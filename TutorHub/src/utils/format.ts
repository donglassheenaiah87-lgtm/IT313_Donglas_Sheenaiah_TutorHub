export function formatTime12h(time24: string): string {
  const [hoursStr, minutesStr] = time24.split(':');
  const hours = Number(hoursStr);
  const minutes = Number(minutesStr);

  if (Number.isNaN(hours) || Number.isNaN(minutes)) {
    return time24;
  }

  const period = hours >= 12 ? 'PM' : 'AM';
  const displayHour = hours % 12 === 0 ? 12 : hours % 12;
  const paddedMinutes = String(minutes).padStart(2, '0');

  return `${displayHour}:${paddedMinutes} ${period}`;
}

export function formatSchedule(
  day: string,
  startTime: string,
  endTime: string,
): string {
  return `${day} · ${formatTime12h(startTime)} – ${formatTime12h(endTime)}`;
}

export function formatShortSchedule(day: string, startTime: string): string {
  return `${day} ${formatTime12h(startTime)}`;
}

export function formatDistance(meters: number): string {
  const rounded = Math.round(meters);
  if (rounded >= 1000) {
    return `${(rounded / 1000).toFixed(2)} km`;
  }
  return `${rounded} m`;
}

export function validateEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());
}

export function validateStudentId(studentId: string): boolean {
  return /^\d{10}$/.test(studentId.trim());
}

export function validateTopic(topic: string): boolean {
  return topic.trim().length >= 5;
}
