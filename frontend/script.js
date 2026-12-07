// Same origin: nginx forwards /api and /uploads to the backend.
// No IP address is needed here, so this file never has to be edited.
const form = document.getElementById("uploadForm");
const titleInput = document.getElementById("title");
const imageInput = document.getElementById("image");
const gallery = document.getElementById("gallery");
const message = document.getElementById("message");

async function loadImages() {
    try {
        const response = await fetch("/api/images");
        if (!response.ok) throw new Error("Unable to load images");

        const images = await response.json();
        gallery.innerHTML = "";

        images.forEach((image) => {
            const card = document.createElement("div");
            card.className = "card";

            const img = document.createElement("img");
            img.src = image.url;
            img.alt = image.title;

            const heading = document.createElement("h3");
            heading.textContent = image.title;

            card.appendChild(img);
            card.appendChild(heading);
            gallery.appendChild(card);
        });
    } catch (error) {
        message.textContent = error.message;
    }
}

form.addEventListener("submit", async (event) => {
    event.preventDefault();

    const formData = new FormData();
    formData.append("title", titleInput.value);
    formData.append("image", imageInput.files[0]);

    try {
        message.textContent = "Uploading...";

        const response = await fetch("/api/upload", {
            method: "POST",
            body: formData
        });
        const result = await response.json();

        if (!response.ok) throw new Error(result.message || "Upload failed");

        message.textContent = "Image uploaded successfully!";
        form.reset();
        await loadImages();
    } catch (error) {
        message.textContent = error.message;
    }
});

loadImages();
