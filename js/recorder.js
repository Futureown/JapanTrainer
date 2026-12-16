// Nimmt die eigene Stimme auf. Die Aufnahme bleibt im Arbeitsspeicher und verlässt das Gerät nicht.

import { mediaMode } from "./speech.js";

const MAX_MS = 6000;

export class RecorderError extends Error {}

export class Recorder {
  #rec = null;
  #player = null;
  url = null;

  get active() {
    return this.#rec?.state === "recording";
  }

  /** Startet die Aufnahme. onLevel bekommt laufend die Lautstärke (0 bis 1), onDone das Ende. */
  async start({ onLevel, onDone }) {
    if (!window.isSecureContext) {
      throw new RecorderError("Aufnehmen geht nur über eine sichere Adresse (https).");
    }
    if (!navigator.mediaDevices?.getUserMedia || !window.MediaRecorder) {
      throw new RecorderError("Dieser Browser kann nicht aufnehmen. Safari und Chrome können es.");
    }
    let stream;
    mediaMode("auto");
    try {
      stream = await navigator.mediaDevices.getUserMedia({ audio: true });
    } catch (err) {
      mediaMode("playback");
      throw new RecorderError(
        err.name === "NotFoundError"
          ? "Es ist kein Mikrofon angeschlossen."
          : "Kein Zugriff auf das Mikrofon. Erlaube es in den Einstellungen deines Browsers und versuch es noch mal.",
      );
    }
    const rec = new MediaRecorder(stream);
    this.#rec = rec;
    const chunks = [];
    const ctx = new (window.AudioContext || window.webkitAudioContext)();
    const analyser = ctx.createAnalyser();
    analyser.fftSize = 512;
    ctx.createMediaStreamSource(stream).connect(analyser);
    const data = new Uint8Array(analyser.fftSize);
    let peak = 0;
    const meter = setInterval(() => {
      analyser.getByteTimeDomainData(data);
      let max = 0;
      for (const v of data) max = Math.max(max, Math.abs(v - 128) / 128);
      peak = Math.max(peak, max);
      onLevel?.(Math.min(1, max * 1.8));
    }, 60);
    const limit = setTimeout(() => this.stop(), MAX_MS);

    rec.ondataavailable = (e) => e.data.size && chunks.push(e.data);
    rec.onstop = () => {
      clearInterval(meter);
      clearTimeout(limit);
      stream.getTracks().forEach((t) => t.stop()); // sonst bleibt der Ton auf dem iPhone leise
      ctx.close();
      mediaMode("playback");
      if (this.url) URL.revokeObjectURL(this.url);
      this.url = URL.createObjectURL(new Blob(chunks, { type: rec.mimeType }));
      onDone?.({ silent: peak < 0.02 });
    };
    rec.start();
  }

  stop() {
    if (this.active) this.#rec.stop();
  }

  play() {
    this.halt();
    return new Promise((resolve) => {
      if (!this.url) return resolve();
      const a = new Audio(this.url);
      this.#player = a;
      a.onended = a.onerror = a.onpause = resolve;
      a.play().catch(resolve);
    });
  }

  halt() {
    this.#player?.pause();
    this.#player = null;
  }

  dispose() {
    this.stop();
    this.halt();
  }
}
