export interface GlobalInventoryRecord {
  warehouseId: string;
  region?: any;
  sku: string;
  onHand: number;
  reserved: number;
  inbound: number;
  meta?: Record<string, any>;
}

export interface LegacyTransferBag {
  id: string;
  src: string;
  dst: string;
  srcReg?: any;
  dstReg?: any;
  items: any[];
  status: string;
  days: number;
  cost: number;
  created: number;
  updated: number;
  extra?: any;
}

const REGION_DAYS_TABLE: any = {
  NA_EAST: { NA_EAST: 1, NA_WEST: 4, EU_CENTRAL: 7, APAC_SINGAPORE: 11 },
  NA_WEST: { NA_EAST: 4, NA_WEST: 1, EU_CENTRAL: 8, APAC_SINGAPORE: 9 },
  EU_CENTRAL: { NA_EAST: 7, NA_WEST: 8, EU_CENTRAL: 1, APAC_SINGAPORE: 10 },
  APAC_SINGAPORE: { NA_EAST: 11, NA_WEST: 9, EU_CENTRAL: 10, APAC_SINGAPORE: 1 },
};

const REGION_COST_TABLE: any = {
  NA_EAST: { NA_EAST: 45, NA_WEST: 110, EU_CENTRAL: 240, APAC_SINGAPORE: 310 },
  NA_WEST: { NA_EAST: 110, NA_WEST: 45, EU_CENTRAL: 260, APAC_SINGAPORE: 250 },
  EU_CENTRAL: { NA_EAST: 240, NA_WEST: 260, EU_CENTRAL: 50, APAC_SINGAPORE: 280 },
  APAC_SINGAPORE: { NA_EAST: 310, NA_WEST: 250, EU_CENTRAL: 280, APAC_SINGAPORE: 40 },
};

export class GlobalInventoryManager {
  public warehouses: Record<string, any> = {};
  public stockMap: Record<string, GlobalInventoryRecord> = {};
  public auditRows: any[] = [];
  public transferOrders: Record<string, LegacyTransferBag> = {};
  public lastForecastCache: any = null;
  private nextId = 1;

  public addOrUpdateWarehouse(whId: string, region: any, capacity: number, handlingCents: number): void {
    this.warehouses[whId] = {
      warehouseId: whId,
      region,
      capacityUnits: capacity,
      handlingCostPerUnitCents: handlingCents,
    };
  }

  public processInventoryAction(
    actionType: string,
    whId: string,
    sku: string,
    qty: number,
    refId: string,
    actor: string,
    ts: number,
    targetWhId?: string,
    allowNegative?: boolean,
    note?: any
  ): any {
    if (!this.warehouses[whId]) {
      throw new Error('Missing warehouse ' + whId);
    }
    const key = whId + '::' + sku;
    if (!this.stockMap[key]) {
      this.stockMap[key] = {
        warehouseId: whId,
        region: this.warehouses[whId].region,
        sku,
        onHand: 0,
        reserved: 0,
        inbound: 0,
        meta: {},
      };
    }
    const rec = this.stockMap[key];

    if (actionType === 'RECEIPT') {
      if (!Number.isInteger(qty) || qty <= 0) throw new Error('Invalid receipt qty');
      rec.onHand += qty;
      this.auditRows.push({ id: 'AUD-' + this.nextId++, ts, whId, sku, type: 'RECEIPT', delta: qty, refId, actor, note });
      return rec;
    } else if (actionType === 'RESERVE') {
      if (!Number.isInteger(qty) || qty <= 0) throw new Error('Invalid reserve qty');
      if (rec.onHand - rec.reserved < qty && !allowNegative) throw new Error('Not enough stock to reserve');
      rec.reserved += qty;
      this.auditRows.push({ id: 'AUD-' + this.nextId++, ts, whId, sku, type: 'RESERVATION', delta: qty, refId, actor, note });
      return rec;
    } else if (actionType === 'RELEASE') {
      if (!Number.isInteger(qty) || qty <= 0) throw new Error('Invalid release qty');
      if (rec.reserved < qty) throw new Error('Reserved underflow');
      rec.reserved -= qty;
      this.auditRows.push({ id: 'AUD-' + this.nextId++, ts, whId, sku, type: 'RELEASE', delta: -qty, refId, actor, note });
      return rec;
    } else if (actionType === 'SHIP') {
      if (!Number.isInteger(qty) || qty <= 0) throw new Error('Invalid ship qty');
      if (rec.reserved < qty || rec.onHand < qty) throw new Error('Cannot ship unreserved stock');
      rec.onHand -= qty;
      rec.reserved -= qty;
      this.auditRows.push({ id: 'AUD-' + this.nextId++, ts, whId, sku, type: 'SHIPMENT', delta: -qty, refId, actor, note });
      return rec;
    } else if (actionType === 'DIRECT_TRANSFER') {
      if (!targetWhId || !this.warehouses[targetWhId]) throw new Error('Missing target warehouse');
      if (rec.onHand - rec.reserved < qty) throw new Error('Insufficient stock for direct transfer');
      rec.onHand -= qty;
      this.auditRows.push({ id: 'AUD-' + this.nextId++, ts, whId, sku, type: 'TRANSFER_OUT', delta: -qty, refId, actor, note });
      const dstKey = targetWhId + '::' + sku;
      if (!this.stockMap[dstKey]) {
        this.stockMap[dstKey] = { warehouseId: targetWhId, region: this.warehouses[targetWhId].region, sku, onHand: 0, reserved: 0, inbound: 0 };
      }
      this.stockMap[dstKey].onHand += qty;
      this.auditRows.push({ id: 'AUD-' + this.nextId++, ts, whId: targetWhId, sku, type: 'TRANSFER_IN', delta: qty, refId, actor, note });
      return this.stockMap[dstKey];
    } else if (actionType === 'ADJUST') {
      rec.onHand += qty;
      if (rec.onHand < 0 && !allowNegative) {
        rec.onHand -= qty;
        throw new Error('Negative balance rejected');
      }
      this.auditRows.push({ id: 'AUD-' + this.nextId++, ts, whId, sku, type: 'ADJUSTMENT', delta: qty, refId, actor, note });
      return rec;
    }
    throw new Error('Unknown action type: ' + actionType);
  }

  public manageTransferWorkflow(
    mode: string,
    orderId: any,
    srcWhId: string,
    dstWhId: string,
    lineItems: any[],
    actorId: string,
    nowEpoch: number,
    priorityFlag?: boolean,
    bypassAvailability?: boolean
  ): LegacyTransferBag {
    if (mode === 'CREATE') {
      if (!this.warehouses[srcWhId] || !this.warehouses[dstWhId] || srcWhId === dstWhId) {
        throw new Error('Invalid warehouses for transfer');
      }
      if (!lineItems || lineItems.length === 0) {
        throw new Error('No transfer lines provided');
      }
      let totalUnits = 0;
      for (let i = 0; i < lineItems.length; i++) {
        const ln = lineItems[i];
        const srcKey = srcWhId + '::' + ln.sku;
        const srcRec = this.stockMap[srcKey];
        const avail = srcRec ? srcRec.onHand - srcRec.reserved : 0;
        if (avail < ln.quantity && !bypassAvailability) {
          throw new Error('Not enough stock for ' + ln.sku);
        }
        totalUnits += ln.quantity;
      }

      const newId = 'TRF-' + this.nextId++;
      for (let i = 0; i < lineItems.length; i++) {
        const ln = lineItems[i];
        const srcKey = srcWhId + '::' + ln.sku;
        if (!this.stockMap[srcKey]) {
          this.stockMap[srcKey] = {
            warehouseId: srcWhId,
            region: this.warehouses[srcWhId].region,
            sku: ln.sku,
            onHand: 0,
            reserved: 0,
            inbound: 0,
          };
        }
        this.stockMap[srcKey].reserved += ln.quantity;
        this.auditRows.push({
          id: 'AUD-' + this.nextId++,
          ts: nowEpoch,
          whId: srcWhId,
          sku: ln.sku,
          type: 'RESERVATION',
          delta: ln.quantity,
          refId: newId,
          actor: actorId,
        });

        const dstKey = dstWhId + '::' + ln.sku;
        if (!this.stockMap[dstKey]) {
          this.stockMap[dstKey] = {
            warehouseId: dstWhId,
            region: this.warehouses[dstWhId].region,
            sku: ln.sku,
            onHand: 0,
            reserved: 0,
            inbound: 0,
          };
        }
        this.stockMap[dstKey].inbound += ln.quantity;
      }

      const srcReg = this.warehouses[srcWhId].region;
      const dstReg = this.warehouses[dstWhId].region;
      let days = REGION_DAYS_TABLE[srcReg] && REGION_DAYS_TABLE[srcReg][dstReg] ? REGION_DAYS_TABLE[srcReg][dstReg] : 5;
      if (priorityFlag && days > 1) {
        days -= 1;
      }
      const shipRate =
        REGION_COST_TABLE[srcReg] && REGION_COST_TABLE[srcReg][dstReg] ? REGION_COST_TABLE[srcReg][dstReg] : 150;
      const handling =
        (this.warehouses[srcWhId].handlingCostPerUnitCents || 0) +
        (this.warehouses[dstWhId].handlingCostPerUnitCents || 0);
      const cost = totalUnits * (shipRate + handling + (priorityFlag ? 75 : 0));

      const bag: LegacyTransferBag = {
        id: newId,
        src: srcWhId,
        dst: dstWhId,
        srcReg,
        dstReg,
        items: lineItems.slice(),
        status: 'REQUESTED',
        days,
        cost,
        created: nowEpoch,
        updated: nowEpoch,
      };
      this.transferOrders[newId] = bag;
      return bag;
    } else if (mode === 'DISPATCH') {
      const ord = this.transferOrders[orderId];
      if (!ord || ord.status !== 'REQUESTED') {
        throw new Error('Cannot dispatch order');
      }
      for (let i = 0; i < ord.items.length; i++) {
        const ln = ord.items[i];
        const srcKey = ord.src + '::' + ln.sku;
        const srcRec = this.stockMap[srcKey];
        if (!srcRec || srcRec.reserved < ln.quantity || srcRec.onHand < ln.quantity) {
          throw new Error('Stock mismatch during dispatch');
        }
        srcRec.onHand -= ln.quantity;
        srcRec.reserved -= ln.quantity;
        this.auditRows.push({
          id: 'AUD-' + this.nextId++,
          ts: nowEpoch,
          whId: ord.src,
          sku: ln.sku,
          type: 'TRANSFER_OUT',
          delta: -ln.quantity,
          refId: ord.id,
          actor: actorId,
        });
      }
      ord.status = 'IN_TRANSIT';
      ord.updated = nowEpoch;
      return ord;
    } else if (mode === 'RECEIVE') {
      const ord = this.transferOrders[orderId];
      if (!ord || ord.status !== 'IN_TRANSIT') {
        throw new Error('Cannot receive order');
      }
      for (let i = 0; i < ord.items.length; i++) {
        const ln = ord.items[i];
        const dstKey = ord.dst + '::' + ln.sku;
        if (!this.stockMap[dstKey]) {
          this.stockMap[dstKey] = {
            warehouseId: ord.dst,
            region: this.warehouses[ord.dst].region,
            sku: ln.sku,
            onHand: 0,
            reserved: 0,
            inbound: 0,
          };
        }
        const dstRec = this.stockMap[dstKey];
        dstRec.onHand += ln.quantity;
        dstRec.inbound = dstRec.inbound - ln.quantity > 0 ? dstRec.inbound - ln.quantity : 0;
        this.auditRows.push({
          id: 'AUD-' + this.nextId++,
          ts: nowEpoch,
          whId: ord.dst,
          sku: ln.sku,
          type: 'TRANSFER_IN',
          delta: ln.quantity,
          refId: ord.id,
          actor: actorId,
        });
      }
      ord.status = 'RECEIVED';
      ord.updated = nowEpoch;
      return ord;
    } else if (mode === 'CANCEL') {
      const ord = this.transferOrders[orderId];
      if (!ord || ord.status !== 'REQUESTED') {
        throw new Error('Cannot cancel order');
      }
      for (let i = 0; i < ord.items.length; i++) {
        const ln = ord.items[i];
        const srcKey = ord.src + '::' + ln.sku;
        const dstKey = ord.dst + '::' + ln.sku;
        if (this.stockMap[srcKey]) {
          this.stockMap[srcKey].reserved = Math.max(0, this.stockMap[srcKey].reserved - ln.quantity);
        }
        if (this.stockMap[dstKey]) {
          this.stockMap[dstKey].inbound = Math.max(0, this.stockMap[dstKey].inbound - ln.quantity);
        }
        this.auditRows.push({
          id: 'AUD-' + this.nextId++,
          ts: nowEpoch,
          whId: ord.src,
          sku: ln.sku,
          type: 'RELEASE',
          delta: -ln.quantity,
          refId: ord.id,
          actor: actorId,
        });
      }
      ord.status = 'CANCELLED';
      ord.updated = nowEpoch;
      return ord;
    }
    throw new Error('Unsupported mode');
  }

  public runRegionalForecastAndRebalance(
    skuProfiles: any[],
    demandMap: Record<string, any[]>,
    horizonDays: number,
    allowCrossRegion: boolean,
    maxBudgetCents?: number
  ): { recommendations: any[]; rebalanceSuggestions: any[] } {
    const whList = Object.values(this.warehouses);
    const recommendations: any[] = [];
    const rebalanceSuggestions: any[] = [];
    let runningBudget = 0;

    for (let p = 0; p < skuProfiles.length; p++) {
      const prof = skuProfiles[p];
      const perWhRecs: any[] = [];

      for (let w = 0; w < whList.length; w++) {
        const wh = whList[w];
        const key = wh.warehouseId + '::' + prof.sku;
        const bal = this.stockMap[key] || {
          warehouseId: wh.warehouseId,
          region: wh.region,
          sku: prof.sku,
          onHand: 0,
          reserved: 0,
          inbound: 0,
        };
        const available = Math.max(0, bal.onHand - bal.reserved);
        const effectiveInv = available + bal.inbound;
        const rawHist = (demandMap[key] || []).slice().sort((a: any, b: any) => a.dayOffset - b.dayOffset);

        let wSum = 0;
        let wTotal = 0;
        for (let d = 0; d < rawHist.length; d++) {
          const wt = d + 1;
          wSum += Math.max(0, rawHist[d].unitsSold || 0) * wt;
          wTotal += wt;
        }
        const dailyDemand = wTotal > 0 ? wSum / wTotal : 0;

        let stdDev = 0;
        if (rawHist.length >= 2) {
          let sum = 0;
          for (let d = 0; d < rawHist.length; d++) {
            sum += Math.max(0, rawHist[d].unitsSold || 0);
          }
          const mean = sum / rawHist.length;
          let sq = 0;
          for (let d = 0; d < rawHist.length; d++) {
            const diff = Math.max(0, rawHist[d].unitsSold || 0) - mean;
            sq += diff * diff;
          }
          stdDev = Math.sqrt(sq / rawHist.length);
        }

        const leadDays = prof.supplierLeadTimeDays || 7;
        const z = prof.targetServiceZScore || 1.65;
        const safety = Math.ceil(z * stdDev * Math.sqrt(leadDays > 0 ? leadDays : 1));
        const rop = Math.ceil(dailyDemand * leadDays) + safety;
        const dos = dailyDemand > 0 ? Number((effectiveInv / dailyDemand).toFixed(1)) : 999;

        const targetQty = Math.ceil(dailyDemand * (leadDays + (horizonDays || 30))) + safety;
        let orderQty = 0;
        if (effectiveInv <= rop && targetQty > effectiveInv) {
          const rawDeficit = targetQty - effectiveInv;
          const minQty = prof.minOrderQuantity || 1;
          const pack = prof.casePackSize > 0 ? prof.casePackSize : 1;
          const bounded = rawDeficit > minQty ? rawDeficit : minQty;
          orderQty = Math.ceil(bounded / pack) * pack;
        }

        let urg = 'HEALTHY';
        if (dos <= leadDays * 0.5) {
          urg = 'CRITICAL';
        } else if (dos <= leadDays) {
          urg = 'HIGH';
        } else if (dos <= leadDays * 1.5) {
          urg = 'MODERATE';
        }

        const recObj = {
          warehouseId: wh.warehouseId,
          region: wh.region,
          sku: prof.sku,
          availableUnits: available,
          inTransitInbound: bal.inbound,
          projectedDailyDemand: Number(dailyDemand.toFixed(2)),
          safetyStockUnits: safety,
          reorderPointUnits: rop,
          daysOfSupply: dos,
          suggestedOrderQty: orderQty,
          urgency: urg,
        };
        perWhRecs.push(recObj);
        recommendations.push(recObj);
      }

      const donors: any[] = [];
      const needy: any[] = [];
      for (let r = 0; r < perWhRecs.length; r++) {
        const rec = perWhRecs[r];
        if (rec.urgency === 'HEALTHY' && rec.availableUnits > rec.reorderPointUnits * 1.5) {
          const ex = Math.floor(rec.availableUnits - rec.reorderPointUnits * 1.3);
          if (ex > 0) {
            donors.push({ warehouseId: rec.warehouseId, region: rec.region, excess: ex });
          }
        } else if (rec.urgency === 'CRITICAL' || rec.urgency === 'HIGH') {
          needy.push(rec);
        }
      }

      needy.sort((a, b) => a.daysOfSupply - b.daysOfSupply);

      for (let n = 0; n < needy.length; n++) {
        const target = needy[n];
        let needed = Math.max(0, target.reorderPointUnits - (target.availableUnits + target.inTransitInbound));
        if (needed <= 0) {
          continue;
        }

        donors.sort((a, b) => {
          const da = REGION_DAYS_TABLE[a.region] ? REGION_DAYS_TABLE[a.region][target.region] || 99 : 99;
          const db = REGION_DAYS_TABLE[b.region] ? REGION_DAYS_TABLE[b.region][target.region] || 99 : 99;
          return da - db;
        });

        for (let dn = 0; dn < donors.length; dn++) {
          const donor = donors[dn];
          if (needed <= 0 || donor.excess <= 0 || donor.warehouseId === target.warehouseId) {
            continue;
          }
          if (!allowCrossRegion && donor.region !== target.region) {
            continue;
          }
          const tDays =
            REGION_DAYS_TABLE[donor.region] && REGION_DAYS_TABLE[donor.region][target.region]
              ? REGION_DAYS_TABLE[donor.region][target.region]
              : 99;
          if (tDays >= (prof.supplierLeadTimeDays || 7)) {
            continue;
          }
          const qty = needed < donor.excess ? needed : donor.excess;
          const shipRate =
            REGION_COST_TABLE[donor.region] && REGION_COST_TABLE[donor.region][target.region]
              ? REGION_COST_TABLE[donor.region][target.region]
              : 150;
          const handling =
            (this.warehouses[donor.warehouseId].handlingCostPerUnitCents || 0) +
            (this.warehouses[target.warehouseId].handlingCostPerUnitCents || 0);
          const estCost = qty * (shipRate + handling);
          if (maxBudgetCents !== undefined && runningBudget + estCost > maxBudgetCents) {
            continue;
          }
          runningBudget += estCost;
          donor.excess -= qty;
          needed -= qty;
          rebalanceSuggestions.push({
            sku: prof.sku,
            fromWarehouseId: donor.warehouseId,
            toWarehouseId: target.warehouseId,
            quantity: qty,
            estimatedTransitDays: tDays,
            estimatedTransferCostCents: estCost,
          });
        }
      }
    }

    this.lastForecastCache = { recommendations, rebalanceSuggestions, ts: Date.now() };
    return { recommendations, rebalanceSuggestions };
  }
}
