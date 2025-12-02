$(document).ready(function () {
  console.log("✅ forgot.js loaded");

  $("#forgotForm").submit(function (e) {
    e.preventDefault();

    const $btn = $(this).find("button[type=submit]");
    $btn.prop("disabled", true).text("Sending...");

    $.ajax({
      type: "POST",
      url: "/api/auth/forgot-password",
      data: $(this).serialize(),
      dataType: "json",
      success: function (res) {
        showMsg("success", "📩 Reset code sent to your email!");
        setTimeout(() => window.location.href = "/reset-password", 1500);
      },
      error: function (xhr) {
        const msg = xhr.responseJSON?.error || xhr.responseJSON?.message || "Failed to send reset code.";
        showMsg("danger", `❌ ${msg}`);
        $btn.prop("disabled", false).text("Send Reset Code");
      },
    });
  });

  function showMsg(type, text) {
    $("#forgotMsg")
      .removeClass()
      .addClass(`alert alert-${type} py-2 text-center`)
      .html(text)
      .fadeIn();
    setTimeout(() => $("#forgotMsg").fadeOut(), 4000);
  }
});
