// Notification abstraction supporting Browser Notifications API, Web Audio sound, and Text-to-Speech (TTS)

export async function requestNotificationPermission() {
  if (!('Notification' in window)) {
    return 'unsupported';
  }
  if (Notification.permission === 'granted') {
    return 'granted';
  }
  if (Notification.permission !== 'denied') {
    const permission = await Notification.requestPermission();
    return permission;
  }
  return Notification.permission;
}

export function playNotificationSound() {
  try {
    const AudioContext = window.AudioContext || window.webkitAudioContext;
    if (!AudioContext) return;
    const ctx = new AudioContext();

    const osc1 = ctx.createOscillator();
    const osc2 = ctx.createOscillator();
    const gain = ctx.createGain();

    osc1.type = 'sine';
    osc1.frequency.setValueAtTime(523.25, ctx.currentTime); // C5
    osc1.frequency.exponentialRampToValueAtTime(659.25, ctx.currentTime + 0.15); // E5

    osc2.type = 'triangle';
    osc2.frequency.setValueAtTime(659.25, ctx.currentTime + 0.15);
    osc2.frequency.exponentialRampToValueAtTime(783.99, ctx.currentTime + 0.3); // G5

    gain.gain.setValueAtTime(0.15, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.4);

    osc1.connect(gain);
    osc2.connect(gain);
    gain.connect(ctx.destination);

    osc1.start();
    osc2.start();
    osc1.stop(ctx.currentTime + 0.4);
    osc2.stop(ctx.currentTime + 0.4);
  } catch (err) {
    console.warn('Audio play error:', err);
  }
}

export function speakText(text, settings = {}) {
  if (!('speechSynthesis' in window)) return;
  try {
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = settings.voice_language || 'en-US';
    utterance.rate = settings.voice_speed || 1.0;
    window.speechSynthesis.speak(utterance);
  } catch (err) {
    console.warn('Speech synthesis error:', err);
  }
}

export function notifyUser(title, body, options = {}) {
  const { settings = {} } = options;

  // 1. Play sound if enabled
  if (settings.notification_sound !== 0) {
    playNotificationSound();
  }

  // 2. Text-to-Speech if enabled
  if (settings.voice_alerts !== 0) {
    speakText(`${title}. ${body || ''}`, settings);
  }

  // 3. Browser system notification
  if ('Notification' in window && Notification.permission === 'granted') {
    try {
      new Notification(title, {
        body,
        icon: '/logo.png',
        badge: '/logo.png'
      });
    } catch (err) {
      console.warn('Browser notification error:', err);
    }
  }
}

export function getReminderLifecycleStatus(reminder) {
  if (reminder.completed) return 'COMPLETED';

  const now = new Date();

  if (reminder.snoozed_until) {
    const snoozeTime = new Date(reminder.snoozed_until);
    if (snoozeTime > now) return 'SNOOZED';
  }

  const reminderDateTimeStr = `${reminder.date}T${reminder.time || '09:00'}:00`;
  const reminderTime = new Date(reminderDateTimeStr);

  const diffMinutes = (now.getTime() - reminderTime.getTime()) / (1000 * 60);

  if (diffMinutes >= 0 && diffMinutes <= 5) {
    return 'DUE_NOW';
  } else if (diffMinutes > 5) {
    return 'MISSED';
  } else {
    return 'UPCOMING';
  }
}
