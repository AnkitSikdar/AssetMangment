$(document).ready(function () {
  console.log("✅ reset.js loaded");

  $("#resetForm").submit(function (e) {
    e.preventDefault();

    const newPass = $("input[name=newPassword]").val();
    const confirm = $("#confirmNewPassword").val();

    if (newPass !== confirm) {
      showMsg("danger", "❌ Passwords do not match!");
      return;
    }

    const $btn = $(this).find("button[type=submit]");
    $btn.prop("disabled", true).text("Resetting...");

    $.ajax({
      type: "POST",
      url: "/api/auth/reset-password",
      data: $(this).serialize(),
      dataType: "json",
      success: function (res) {
        showMsg("success", "✅ Password reset successful! Redirecting to login...");
        setTimeout(() => (window.location.href = "/login"), 2000);
      },
      error: function (xhr) {
        const msg = xhr.responseJSON?.error || xhr.responseJSON?.message || "Failed to reset password.";
        showMsg("danger", `❌ ${msg}`);
        $btn.prop("disabled", false).text("Reset Password");
      },
    });
  });

  function showMsg(type, text) {
    $("#resetMsg")
      .removeClass()
      .addClass(`alert alert-${type} py-2 text-center`)
      .html(text)
      .fadeIn();
    setTimeout(() => $("#resetMsg").fadeOut(), 4000);
  }
});
