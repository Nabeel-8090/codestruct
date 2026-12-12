import React, { useState } from 'react';

export function ClinicTimeSlotPicker(props) {
  const [activeDate, setActiveDate] = useState(props.dates && props.dates.length > 0 ? props.dates[0].iso : '');
  const [visitType, setVisitType] = useState(props.visitTypes && props.visitTypes.length > 0 ? props.visitTypes[0] : 'In-Person');
  const [selectedSlotId, setSelectedSlotId] = useState(null);
  const [confirmedMsg, setConfirmedMsg] = useState('');

  const allSlots = props.slotsByDate && props.slotsByDate[activeDate] ? props.slotsByDate[activeDate] : [];
  const morningSlots = [];
  const afternoonSlots = [];
  for (let i = 0; i < allSlots.length; i++) {
    const s = allSlots[i];
    if (!s.visitType || s.visitType === visitType) {
      const hr = parseInt(s.startTime.split(':')[0], 10);
      if (hr < 12) {
        morningSlots.push(s);
      } else {
        afternoonSlots.push(s);
      }
    }
  }

  let chosenSlotObj = null;
  for (let i = 0; i < allSlots.length; i++) {
    if (allSlots[i].id === selectedSlotId) {
      chosenSlotObj = allSlots[i];
    }
  }

  return (
    <div style={{ border: '1px solid #d0d7de', borderRadius: 10, padding: 20 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
        <h2 style={{ margin: 0 }}>{props.clinicName ? props.clinicName : 'Downtown Medical'}</h2>
        <div style={{ display: 'flex', gap: 6 }}>
          {(props.visitTypes ? props.visitTypes : ['In-Person', 'Telehealth']).map((vt) => (
            <button
              key={vt}
              type="button"
              onClick={() => {
                setVisitType(vt);
                setSelectedSlotId(null);
                setConfirmedMsg('');
              }}
              style={{
                padding: '6px 12px',
                background: visitType === vt ? '#0969da' : '#f6f8fa',
                color: visitType === vt ? '#ffffff' : '#24292f',
                border: '1px solid #d0d7de',
              }}
            >
              {vt}
            </button>
          ))}
        </div>
      </div>

      <div style={{ display: 'flex', gap: 8, overflowX: 'auto', marginBottom: 20 }}>
        {(props.dates ? props.dates : []).map((d) => (
          <button
            key={d.iso}
            type="button"
            disabled={d.availableCount === 0}
            onClick={() => {
              setActiveDate(d.iso);
              setSelectedSlotId(null);
              setConfirmedMsg('');
            }}
            style={{
              padding: '8px 12px',
              border: activeDate === d.iso ? '2px solid #0969da' : '1px solid #d0d7de',
              background: d.availableCount === 0 ? '#f3f4f6' : '#ffffff',
            }}
          >
            <div>{d.weekday}</div>
            <div><strong>{d.label}</strong></div>
            <div style={{ fontSize: 11 }}>{d.availableCount} open</div>
          </button>
        ))}
      </div>

      <div style={{ marginBottom: 18 }}>
        <h4>Morning</h4>
        {morningSlots.length === 0 ? (
          <p style={{ color: '#6e7781' }}>No times remaining in this window.</p>
        ) : (
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
            {morningSlots.map((slot) => (
              <button
                key={slot.id}
                type="button"
                disabled={!slot.available}
                onClick={() => {
                  setSelectedSlotId(slot.id);
                  setConfirmedMsg('');
                }}
                style={{
                  padding: '8px 10px',
                  border: selectedSlotId === slot.id ? '2px solid #0969da' : '1px solid #d0d7de',
                  background: !slot.available ? '#eaeef2' : selectedSlotId === slot.id ? '#ddf4ff' : '#ffffff',
                }}
              >
                <div>{slot.startTime}</div>
                <div style={{ fontSize: 11 }}>{slot.clinician}</div>
              </button>
            ))}
          </div>
        )}
      </div>

      <div style={{ marginBottom: 18 }}>
        <h4>Afternoon</h4>
        {afternoonSlots.length === 0 ? (
          <p style={{ color: '#6e7781' }}>No times remaining in this window.</p>
        ) : (
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
            {afternoonSlots.map((slot) => (
              <button
                key={slot.id}
                type="button"
                disabled={!slot.available}
                onClick={() => {
                  setSelectedSlotId(slot.id);
                  setConfirmedMsg('');
                }}
                style={{
                  padding: '8px 10px',
                  border: selectedSlotId === slot.id ? '2px solid #0969da' : '1px solid #d0d7de',
                  background: !slot.available ? '#eaeef2' : selectedSlotId === slot.id ? '#ddf4ff' : '#ffffff',
                }}
              >
                <div>{slot.startTime}</div>
                <div style={{ fontSize: 11 }}>{slot.clinician}</div>
              </button>
            ))}
          </div>
        )}
      </div>

      {chosenSlotObj ? (
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', paddingTop: 12, borderTop: '1px solid #d0d7de' }}>
          <span>
            <strong>{chosenSlotObj.startTime}</strong> with {chosenSlotObj.clinician} ({visitType})
          </span>
          <button
            type="button"
            onClick={() => {
              setConfirmedMsg('Appointment requested for ' + chosenSlotObj.startTime);
              if (props.onBookSlot) {
                props.onBookSlot({ date: activeDate, visitType: visitType, slot: chosenSlotObj });
              }
            }}
          >
            Confirm Appointment
          </button>
        </div>
      ) : null}
      {confirmedMsg ? <p style={{ color: '#1a7f37', marginTop: 8 }}>{confirmedMsg}</p> : null}
    </div>
  );
}
