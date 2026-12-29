/** The student's spoken answers. They stay in this tab's memory and are never sent anywhere. */
let stream: MediaStream | null = null;
const takes = new Map<string, string>();

export async function openMicrophone(): Promise<boolean> {
  try {
    stream ??= await navigator.mediaDevices.getUserMedia({ audio: true });
    return true;
  } catch {
    return false;
  }
}
export function closeMicrophone() {
  stream?.getTracks().forEach((t) => t.stop());
  stream = null;
}
export const microphoneOn = () => !!stream;
export const takeOf = (id: string) => takes.get(id);
export function clearTakes() {
  takes.forEach((url) => URL.revokeObjectURL(url));
  takes.clear();
}

/** Records until the returned function is called. Asking for the microphone here would take the student out of the test, so it does nothing if it is off. */
export function record(id: string): () => void {
  if (!stream) return () => {};
  const recorder = new MediaRecorder(stream);
  const chunks: Blob[] = [];
  recorder.ondataavailable = (e) => chunks.push(e.data);
  recorder.onstop = () => takes.set(id, URL.createObjectURL(new Blob(chunks, { type: recorder.mimeType })));
  recorder.start();
  return () => recorder.state !== 'inactive' && recorder.stop();
}
