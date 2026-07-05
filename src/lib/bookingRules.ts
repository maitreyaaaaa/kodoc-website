export function addMinutesToTime(time: string, minutes: number) {
  const [hour, minute] = time.split(":").map(Number);
  const date = new Date(Date.UTC(2000, 0, 1, hour, minute + minutes));
  return date.toISOString().slice(11, 16);
}

export function getAvailableSlots(input: {
  startTime: string;
  endTime: string;
  duration: number;
  bufferTime: number;
  takenTimes: string[];
}) {
  const slots: string[] = [];
  const taken = new Set(input.takenTimes.map((item) => item.slice(0, 5)));
  const step = input.duration + input.bufferTime;
  let current = input.startTime.slice(0, 5);

  while (current < input.endTime.slice(0, 5)) {
    if (addMinutesToTime(current, input.duration) <= input.endTime.slice(0, 5) && !taken.has(current)) {
      slots.push(current);
    }
    current = addMinutesToTime(current, step);
  }

  return slots;
}

