import { useEffect, useRef, useState } from "react";

function App() {
  const videoRef = useRef(null);
  const mediaRecorderRef = useRef(null);
  const [recording, setRecording] = useState(false);
  const chunksRef = useRef([]);

  useEffect(() => {
    async function startCamera() {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: true,
        audio: true,
      });
      videoRef.current.srcObject = stream;

      mediaRecorderRef.current = new MediaRecorder(stream);

      mediaRecorderRef.current.ondataavailable = (e) =>
        chunksRef.current.push(e.data);

      mediaRecorderRef.current.onstop = async () => {
        const blob = new Blob(chunksRef.current, { type: "video/webm" });
        chunksRef.current = [];

        const formData = new FormData();
        formData.append("file", blob, "message.webm");

        await fetch("http://localhost:5000/upload", {
          method: "POST",
          body: formData,
        });

        alert("Message sent!");
      };
    }

    startCamera();
  }, []);

  const toggleRecording = () => {
    if (!recording) {
      mediaRecorderRef.current.start();
      setRecording(true);
    } else {
      mediaRecorderRef.current.stop();
      setRecording(false);
    }
  };

  return (
    <div style={{ padding: 20 }}>
      <h2>Door Camera</h2>
      <video
        ref={videoRef}
        autoPlay
        playsInline
        style={{ width: "100%", maxWidth: 600, borderRadius: 10 }}
      />
      <br /><br />
      <button onClick={toggleRecording}>
        {recording ? "Stop Recording" : "Record Message"}
      </button>
    </div>
  );
}

export default App;
