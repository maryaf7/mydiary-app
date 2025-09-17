function login() {
  const username = document.getElementById("username").value;
  const password = document.getElementById("password").value;

  if (username && password) {
    document.getElementById("login-page").classList.remove("active");
    document.getElementById("diary-page").classList.add("active");

    const today = new Date().toLocaleDateString();
    document.getElementById("today-date").innerText = "Date: " + today;
  } else {
    alert("Please enter username and password");
  }
}

function logout() {
  document.getElementById("diary-page").classList.remove("active");
  document.getElementById("login-page").classList.add("active");
  // Clear input fields on logout
  document.getElementById("username").value = "";
  document.getElementById("password").value = "";
  document.getElementById("good").value = "";
  document.getElementById("good-reason").value = "";
  document.getElementById("bad").value = "";
  document.getElementById("bad-reason").value = "";
  document.getElementById("content").value = "";
  document.getElementById("view-result").innerHTML = "";
  document.getElementById("view-date").value = "";
}

function showTab(tabId) {
  const tabs = document.querySelectorAll(".tab-content");
  tabs.forEach(tab => tab.classList.remove("active"));
  document.getElementById(tabId).classList.add("active");
}

function saveDiary() {
  // ✅ Local date instead of UTC
  const today = new Date();
  const localDate = today.getFullYear() + "-" +
    String(today.getMonth() + 1).padStart(2, "0") + "-" +
    String(today.getDate()).padStart(2, "0");

  const formData = new FormData();
  formData.append("action", "save");
  formData.append("entry_date", localDate);
  formData.append("good", document.getElementById("good").value);
  formData.append("good_reason", document.getElementById("good-reason").value);
  formData.append("bad", document.getElementById("bad").value);
  formData.append("bad_reason", document.getElementById("bad-reason").value);
  formData.append("content", document.getElementById("content").value);

  fetch("mydiary.php", {
    method: "POST",
    body: formData,
    credentials: "include"
  })
    .then(res => res.json())
    .then(data => {
      if (data.status === "success") {
        alert("Diary saved to DB!");
      } else {
        alert("Error: " + data.message);
      }
    })
    .catch(err => {
      console.error("Save failed", err);
      alert("Could not connect to server");
    });
}



function loadDiary() {
  const date = document.getElementById("view-date").value;
  if (!date) {
    alert("Please select a date");
    return;
  }

  fetch(`mydiary.php?action=view&date=${encodeURIComponent(date)}`, {
    method: "GET",
    credentials: "include"
  })
    .then(res => res.json())
    .then(data => {
      if (data.status === "success") {
        const diary = data.data;
        document.getElementById("view-result").innerHTML = `
          <p><strong>Good:</strong> ${diary.good}</p>
          <p><strong>Reason:</strong> ${diary.good_reason}</p>
          <p><strong>Bad:</strong> ${diary.bad}</p>
          <p><strong>Reason:</strong> ${diary.bad_reason}</p>
          <p><strong>Diary:</strong> ${diary.content}</p>
        `;
      } else {
        document.getElementById("view-result").innerHTML = `<p>${data.message}</p>` ;
      }
    })
    .catch(err => {
      console.error("View failed", err);
      document.getElementById("view-result").innerHTML = "<p>Error loading diary.</p>";
    });
}


function editDiary() {
  const today = new Date();
  const localDate = today.getFullYear() + "-" +
    String(today.getMonth() + 1).padStart(2, "0") + "-" +
    String(today.getDate()).padStart(2, "0");

  fetch(`mydiary.php?action=view&date=${encodeURIComponent(localDate)}`, {
    method: "GET",
    credentials: "include"
  })
    .then(res => res.json())
    .then(data => {
      if (data.status === "success") {
        const diary = data.data;
        document.getElementById("good").value = diary.good;
        document.getElementById("good-reason").value = diary.good_reason;
        document.getElementById("bad").value = diary.bad;
        document.getElementById("bad-reason").value = diary.bad_reason;
        document.getElementById("content").value = diary.content;
        alert("You can now edit today’s diary. Make sure to save it again.");
      } else {
        alert("No diary entry exists for today.");
      }
    })
    .catch(err => {
      console.error("Edit load failed", err);
      alert("Error loading diary for edit.");
    });
}

// ... your existing functions (login, logout, saveDiary, loadDiary, etc.)

function linkPartner() {
  const partnerUsername = document.getElementById("partnerUsername").value;
  if (!partnerUsername) {
    alert("Please enter a partner username");
    return;
  }

  const formData = new FormData();
  formData.append("partner_username", partnerUsername);

  fetch("set_partner.php", {
    method: "POST",
    body: formData,
    credentials: "include"
  })
    .then(res => res.json())
    .then(data => {
      if (data.success) {
        document.getElementById("partnerMessage").innerText = data.success;
      } else {
        document.getElementById("partnerMessage").innerText = data.error;
      }
    })
    .catch(err => {
      console.error("Link failed", err);
      document.getElementById("partnerMessage").innerText = "Error linking partner";
    });
}


function toggleAngryMode() {
  document.body.classList.toggle("angry");
}