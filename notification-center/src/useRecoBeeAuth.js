

export function getToken() {
  return localStorage.getItem("recobee_token");
}

export function setToken(token) {
  localStorage.setItem("recobee_token", token);
}

export function logout() {
  localStorage.removeItem("recobee_token");
}
