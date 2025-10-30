// ----- Fetch user data using Promises -----
function getUser(username) {
  return new Promise((resolve, reject) => {
    fetch(`https://api.github.com/users/${username}`)
      .then(response => {
        if (!response.ok) reject("User not found");
        return response.json();
      })
      .then(data => resolve(data))
      .catch(error => reject(error));
  });
}

// ----- Fetch repos using async/await -----
async function getUserData(username) {
  try {
    // Sequential fetch (profile first)
    const user = await getUser(username);

    // Parallel fetch (repos + followers)
    const [repos, followers] = await Promise.all([
      fetch(`https://api.github.com/users/${username}/repos`).then(res => res.json()),
      fetch(`https://api.github.com/users/${username}/followers`).then(res => res.json())
    ]);

    displayProfile(user, repos, followers);
    localStorage.setItem("lastUser", username);
  } catch (error) {
    document.getElementById("profileContainer").innerHTML = `<p class="error">❌ ${error}</p>`;
    document.getElementById("repoContainer").innerHTML = "";
  }
}

// ----- Display profile info -----
function displayProfile(user, repos, followers) {
  const profileContainer = document.getElementById("profileContainer");
  const repoContainer = document.getElementById("repoContainer");

  profileContainer.innerHTML = `
    <img src="${user.avatar_url}" alt="${user.login}">
    <h2>${user.name || user.login}</h2>
    <p>${user.bio || "No bio available"}</p>
    <p>👥 Followers: ${user.followers} | Following: ${user.following}</p>
    <p>📦 Repositories: ${user.public_repos}</p>
  `;

  repoContainer.innerHTML = "<h2>Repositories</h2>";

  repos.slice(0, 10).forEach(repo => {
    const repoCard = document.createElement("div");
    repoCard.classList.add("repo-card");
    repoCard.innerHTML = `
      <h3><a href="${repo.html_url}" target="_blank">${repo.name}</a></h3>
      <p>⭐ Stars: ${repo.stargazers_count} | 🧠 Language: ${repo.language || "N/A"}</p>
    `;
    repoContainer.appendChild(repoCard);
  });
}

// ----- Event listeners -----
document.getElementById("searchBtn").addEventListener("click", () => {
  const username = document.getElementById("usernameInput").value.trim();
  if (username) getUserData(username);
});

// ----- Load cached user -----
window.addEventListener("load", () => {
  const lastUser = localStorage.getItem("lastUser");
  if (lastUser) getUserData(lastUser);
});
