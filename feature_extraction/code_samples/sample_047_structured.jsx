import React, { useMemo, useState } from 'react';

function splitByPeriod(slots) {
  const morning = [];
  const afternoon = [];

  for (const slot of slots) {
    const hour = Number(slot.startTime.split(':')[0]);
    if (hour < 12) {
      morning.push(slot);
    } else {
      afternoon.push(slot);
    }
  }
  return { morning, afternoon };
}

function DateStrip({ dates, activeDate, onSelectDate }) {
  return (
    <div className="date-strip" role="tablist" aria-label="Available clinic dates">
      {dates.map((day) => {
        const isSelected = day.iso === activeDate;
        return (
          <button
            key={day.iso}
            type="button"
            role="tab"
            aria-selected={isSelected}
            className={isSelected ? 'date-pill date-pill--active' : 'date-pill'}
            onClick={() => onSelectDate(day.iso)}
            disabled={day.availableCount === 0}
          >
            <span className="date-pill__weekday">{day.weekday}</span>
            <span className="date-pill__label">{day.label}</span>
            <span className="date-pill__count">{day.availableCount} open</span>
          </button>
        );
      })}
    </div>
  );
}

function SlotGroup({ title, slots, selectedSlotId, onSelectSlot }) {
  if (slots.length === 0) {
    return (
      <div className="slot-group">
        <h4>{title}</h4>
        <p className="slot-group__empty">No times remaining in this window.</p>
      </div>
    );
  }

  return (
    <div className="slot-group">
      <h4>{title}</h4>
      <div className="slot-grid">
        {slots.map((slot) => {
          const isChosen = slot.id === selectedSlotId;
          return (
            <button
              key={slot.id}
              type="button"
              disabled={!slot.available}
              className={isChosen ? 'slot-btn slot-btn--selected' : 'slot-btn'}
              onClick={() => onSelectSlot(slot)}
            >
              <span>{slot.startTime}</span>
              <small>{slot.clinician}</small>
            </button>
          );
        })}
      </div>
    </div>
  );
}

function BookingSummary({ selectedSlot, visitType, onConfirm }) {
  if (!selectedSlot) return null;

  return (
    <footer className="booking-summary">
      <div>
        <strong>{selectedSlot.startTime}</strong> with {selectedSlot.clinician} ({visitType})
      </div>
      <button type="button" className="confirm-btn" onClick={() => onConfirm(selectedSlot)}>
        Confirm Appointment
      </button>
    </footer>
  );
}

export function ClinicTimeSlotPicker({
  clinicName = 'Downtown Medical',
  dates = [],
  slotsByDate = {},
  visitTypes = ['In-Person', 'Telehealth'],
  onBookSlot,
}) {
  const [activeDate, setActiveDate] = useState(dates[0]?.iso || '');
  const [visitType, setVisitType] = useState(visitTypes[0] || 'In-Person');
  const [selectedSlot, setSelectedSlot] = useState(null);

  const filteredSlots = useMemo(() => {
    const daySlots = slotsByDate[activeDate] || [];
    return daySlots.filter((slot) => !slot.visitType || slot.visitType === visitType);
  }, [slotsByDate, activeDate, visitType]);

  const { morning, afternoon } = useMemo(() => splitByPeriod(filteredSlots), [filteredSlots]);

  function handleDateChange(isoDate) {
    setActiveDate(isoDate);
    setSelectedSlot(null);
  }

  function handleVisitTypeChange(nextType) {
    setVisitType(nextType);
    setSelectedSlot(null);
  }

  return (
    <section className="clinic-slot-picker">
      <header className="clinic-slot-picker__header">
        <h2>{clinicName}</h2>
        <div className="visit-type-toggle">
          {visitTypes.map((type) => (
            <button
              key={type}
              type="button"
              className={visitType === type ? 'visit-btn visit-btn--active' : 'visit-btn'}
              onClick={() => handleVisitTypeChange(type)}
            >
              {type}
            </button>
          ))}
        </div>
      </header>

      <DateStrip dates={dates} activeDate={activeDate} onSelectDate={handleDateChange} />

      <div className="slot-sections">
        <SlotGroup
          title="Morning"
          slots={morning}
          selectedSlotId={selectedSlot?.id}
          onSelectSlot={setSelectedSlot}
        />
        <SlotGroup
          title="Afternoon"
          slots={afternoon}
          selectedSlotId={selectedSlot?.id}
          onSelectSlot={setSelectedSlot}
        />
      </div>

      <BookingSummary
        selectedSlot={selectedSlot}
        visitType={visitType}
        onConfirm={(slot) => onBookSlot && onBookSlot({ date: activeDate, visitType, slot })}
      />
    </section>
  );
}
