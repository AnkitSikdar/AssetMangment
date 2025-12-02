$(document).ready(function () {
  console.log("✅ register.js loaded");

  $("#registerForm").submit(function (e) {
    e.preventDefault();

    const password = $("input[name=password]").val();
    const confirm = $("#confirmPassword").val();
    if (password !== confirm) {
      showMsg("danger", "❌ Passwords do not match!");
      return;
    }

    $.ajax({
      type: "POST",
      url: "/api/auth/register",
      data: $(this).serialize(),
      dataType: "json",
      success: function (res) {
        // 🔥 Store tokens from registration response
        if (res.accessToken) {
          localStorage.setItem("accessToken", res.accessToken);
          document.cookie = `token=${res.accessToken}; path=/;`;
          
          showMsg("success", "✅ Account created! Redirecting to subscription...");
          setTimeout(() => (window.location.href = "/subscription"), 1500);
        } else {
          // Fallback if no token returned
          showMsg("success", "✅ Account created! Please login.");
          setTimeout(() => (window.location.href = "/login"), 2000);
        }
      },
      error: function (xhr) {
        const msg = xhr.responseJSON?.error || xhr.responseJSON?.message || "Registration failed.";
        showMsg("danger", `❌ ${msg}`);
      },
    });
  });

  function showMsg(type, text) {
    $("#registerMsg")
      .removeClass()
      .addClass(`alert alert-${type} py-2 text-center`)
      .html(text)
      .fadeIn();
    setTimeout(() => $("#registerMsg").fadeOut(), 4000);
  }
});