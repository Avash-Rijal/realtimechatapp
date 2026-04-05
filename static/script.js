const dropZone = document.getElementById("dropZone");
const progressBar = document.getElementById("progressBar");
const downloadLink = document.getElementById("downloadLink");
const audioControls = document.getElementById("audioControls");

// Drag
dropZone.addEventListener("dragover", e => e.preventDefault());

dropZone.addEventListener("drop", e => {
    e.preventDefault();

    const file = e.dataTransfer.files[0];
    const formData = new FormData();
    formData.append("file", file);

    progressBar.style.width = "30%";

    fetch("/image-to-audio", {
        method: "POST",
        body: formData
    })
    .then(res => {
        if (!res.ok) throw new Error("Server error");
        progressBar.style.width = "70%";
        return res.blob();
    })
    .then(blob => {
        progressBar.style.width = "100%";

        const fileURL = URL.createObjectURL(blob);

        // Clear old controls
        audioControls.innerHTML = "";

        // Create audio element
        const audio = document.createElement("audio");
        audio.src = fileURL;
        audio.controls = true;

        audioControls.appendChild(audio);

        // Download link
        downloadLink.href = fileURL;
        downloadLink.download = "robot36_audio.wav";
        downloadLink.innerText = "⬇️ Download Audio";
        downloadLink.style.display = "block";

        setTimeout(() => progressBar.style.width = "0%", 2000);
    })
    .catch(err => {
        console.error(err);
        alert("Error occurred!");
    });
});