const feed = document.getElementById("feed");
const postForm = document.getElementById("postForm");
const titleInput = document.getElementById("title");
const contentInput = document.getElementById("content");
const imageInput = document.getElementById("imageUpload");

postForm.addEventListener("submit", (event) => {
  event.preventDefault();

  const title = titleInput.value.trim();
  const text = contentInput.value.trim();
  const image = imageInput.files[0];

  if (!title || !text) {
    alert("Completa el título y el contenido.");
    return;
  }

  const post = document.createElement("article");
  post.className = "post";

  const postTitle = document.createElement("h3");
  postTitle.textContent = title;

  const postText = document.createElement("p");
  postText.textContent = text;

  post.append(postTitle, postText);

  if (image) {
    const imageUrl = URL.createObjectURL(image);
    const postImage = document.createElement("img");
    postImage.src = imageUrl;
    postImage.alt = `Imagen de la publicación: ${title}`;
    postImage.addEventListener("load", () => URL.revokeObjectURL(imageUrl), { once: true });
    post.append(postImage);
  }

  let likes = 0;
  const likeButton = document.createElement("button");
  likeButton.className = "likeBtn";
  likeButton.type = "button";
  likeButton.textContent = "❤️ 0";
  likeButton.addEventListener("click", () => {
    likes += 1;
    likeButton.textContent = `❤️ ${likes}`;
  });

  post.append(likeButton);
  feed.prepend(post);
  postForm.reset();
  titleInput.focus();
});
