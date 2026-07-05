"use client";

import { FormEvent, useMemo, useState } from "react";
import type { PublicDoctor, PublicService } from "../lib/bookingApi";
import { publicBookingBaseUrl } from "../lib/bookingApi";

interface BookingWidgetProps {
  clinicId: string;
  doctors: PublicDoctor[];
  services: PublicService[];
}

interface Slot {
  time: string;
  isAvailable: boolean;
}

export function BookingWidget({ clinicId, doctors, services }: BookingWidgetProps) {
  const [doctorId, setDoctorId] = useState(doctors[0]?.id ?? "");
  const [serviceId, setServiceId] = useState(services[0]?.id ?? "");
  const [date, setDate] = useState(new Date().toISOString().slice(0, 10));
  const [slot, setSlot] = useState("");
  const [slots, setSlots] = useState<Slot[]>([]);
  const [patient, setPatient] = useState({ name: "", phone: "", age: "" });
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const selectedService = useMemo(() => services.find((service) => service.id === serviceId), [serviceId, services]);

  async function loadSlots() {
    setError("");
    setMessage("");
    const url = `${publicBookingBaseUrl()}/slots?clinicId=${clinicId}&doctorId=${doctorId}&serviceId=${serviceId}&date=${date}`;
    const response = await fetch(url);
    const body = await response.json();
    if (!response.ok) {
      setError(body?.error?.message ?? "Could not load slots.");
      return;
    }
    setSlots(body.data ?? []);
    setSlot(body.data?.[0]?.time ?? "");
  }

  async function submitBooking(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setMessage("");
    const response = await fetch(`${publicBookingBaseUrl()}/appointments`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        clinicId,
        doctorId,
        serviceId,
        date,
        time: slot,
        patient: { ...patient, age: Number(patient.age) },
      }),
    });
    const body = await response.json();
    if (!response.ok) {
      setError(body?.error?.message ?? "Could not create booking.");
      return;
    }
    setMessage(`Booked for ${body.data.patientName}. Token ${body.data.tokenNumber ?? "will be assigned shortly"}.`);
  }

  return (
    <form className="form" onSubmit={submitBooking}>
      <label className="field">
        Service
        <select value={serviceId} onChange={(event) => setServiceId(event.target.value)}>
          {services.map((service) => (
            <option key={service.id} value={service.id}>
              {service.name} - Rs {service.price}
            </option>
          ))}
        </select>
      </label>
      <label className="field">
        Doctor
        <select value={doctorId} onChange={(event) => setDoctorId(event.target.value)}>
          {doctors.map((doctor) => (
            <option key={doctor.id} value={doctor.id}>
              {doctor.full_name}
            </option>
          ))}
        </select>
      </label>
      <label className="field">
        Date
        <input type="date" value={date} onChange={(event) => setDate(event.target.value)} />
      </label>
      <button className="button secondary" type="button" onClick={() => void loadSlots()}>
        Check available slots
      </button>
      <label className="field">
        Slot
        <select value={slot} onChange={(event) => setSlot(event.target.value)}>
          {slots.length ? null : <option value="">Check slots first</option>}
          {slots.map((item) => (
            <option key={item.time} value={item.time}>
              {item.time}
            </option>
          ))}
        </select>
      </label>
      <label className="field">
        Patient name
        <input value={patient.name} onChange={(event) => setPatient((current) => ({ ...current, name: event.target.value }))} />
      </label>
      <label className="field">
        Phone
        <input value={patient.phone} onChange={(event) => setPatient((current) => ({ ...current, phone: event.target.value }))} />
      </label>
      <label className="field">
        Age
        <input inputMode="numeric" value={patient.age} onChange={(event) => setPatient((current) => ({ ...current, age: event.target.value }))} />
      </label>
      {selectedService ? <p className="muted">{selectedService.duration} minute appointment.</p> : null}
      {error ? <p className="notice">{error}</p> : null}
      {message ? <p className="success">{message}</p> : null}
      <button className="button" type="submit" disabled={!slot}>
        Book appointment
      </button>
    </form>
  );
}

