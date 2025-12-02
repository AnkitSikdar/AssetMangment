$(document).ready(function() {
  console.log("✅ login.js loaded");

  // ===== PASSWORD LOGIN =====
  $("#passwordForm").submit(function(e) {
    e.preventDefault();
    const $btn = $(this).find("button[type=submit]");
    $btn.prop("disabled", true).text("Logging in...");

    $.ajax({
      type: "POST",
      url: "/api/auth/login",
      data: $(this).serialize(),
      dataType: "json",
      success: function(res) {
        if (res.accessToken) {
          localStorage.setItem("accessToken", res.accessToken);
          document.cookie = `token=${res.accessToken}; path=/;`;

          const role = res.user?.role || "user";
          showMsg("success", "✅ Login successful! Redirecting...");
          setTimeout(() => {
            if (role === "admin") {
              window.location.href = "/admin/dashboard";
            } else {
              window.location.href = "/dashboard";
            }
          }, 1000);
        } else {
          showMsg("danger", res.error || "Invalid credentials");
        }
      },
      error: function(xhr) {
        showMsg("danger", xhr.responseJSON?.error || "Login failed.");
      },
      complete: function() {
        $btn.prop("disabled", false).text("Login");
      }
    });
  });

  // ===== REQUEST OTP =====
  let otpTimer;
  $("#otpRequestForm").submit(function(e) {
    e.preventDefault();
    const $btn = $(this).find("button[type=submit]");
    $btn.prop("disabled", true).text("Sending...");

    $.ajax({
      type: "POST",
      url: "/api/auth/request-otp",
      data: $(this).serialize(),
      dataType: "json",
      success: function() {
        showMsg("info", "📩 OTP sent! Please enter the code below.");

        const email = $("#otpRequestForm [name=email]").val();
        $("#otpVerifyForm [name=email]").val(email);
        $("#otpVerifyForm").removeClass("d-none");

        // Create OTP input boxes if not already created
        const otpContainer = $("#otpVerifyForm .otp-boxes");
        if (otpContainer.length === 0) {
          const boxes = `
            <div class="otp-boxes d-flex justify-content-between mt-2">
              ${Array(6)
                .fill('<input type="text" maxlength="1" class="otp-input form-control text-center" style="width:40px;">')
                .join("")}
            </div>`;
          $("#otpVerifyForm .mb-3").prepend(boxes);
        }

        // Auto focus behavior
        $(".otp-input").on("input", function() {
          if (this.value.length === 1) $(this).next(".otp-input").focus();
        });

        startOtpTimer($btn);
      },
      error: function(xhr) {
        const msg = xhr.responseJSON?.error || "Failed to send OTP.";
        showMsg("danger", msg);
        $btn.prop("disabled", false).text("Send OTP");
      }
    });
  });

  // ===== VERIFY OTP =====
  $("#otpVerifyForm").submit(function(e) {
    e.preventDefault();
    const otp = $(".otp-input").map(function() { return $(this).val(); }).get().join('');
    const email = $("#otpVerifyForm [name=email]").val();
    const $btn = $(this).find("button[type=submit]");

    if (otp.length !== 6) {
      showMsg("danger", "Please enter the full 6-digit OTP.");
      return;
    }

    $btn.prop("disabled", true).text("Verifying...");

    $.ajax({
      type: "POST",
      url: "/api/auth/verify-otp",
      data: { email, otp },
      dataType: "json",
      success: function(res) {
        if (res.accessToken) {
          localStorage.setItem("accessToken", res.accessToken);
          document.cookie = `token=${res.accessToken}; path=/;`;

          const role = res.user?.role || "user";
          showMsg("success", "✅ OTP verified! Redirecting...");
          setTimeout(() => {
            if (role === "admin") {
              window.location.href = "/admin/dashboard";
            } else {
              window.location.href = "/dashboard";
            }
          }, 1000);
        } else {
          showMsg("danger", res.error || "Invalid OTP");
        }
      },
      error: function(xhr) {
        const msg = xhr.responseJSON?.error || "Server error";

        // Handle special cases from backend
        if (msg.includes("expired")) {
          showMsg("warning", "⏰ OTP expired. Please request a new one.");
          resetOtpForm();
        } else if (msg.includes("not requested")) {
          showMsg("warning", "⚠️ OTP not requested. Please request OTP again.");
          resetOtpForm();
        } else if (msg.includes("No account") || msg.includes("register first")) {
          showMsg("warning", "🚫 No account found. Please register first.");
          setTimeout(() => (window.location.href = "/register"), 2000);
        } else if (msg.includes("blocked")) {
          showMsg("danger", "❌ Account blocked. Contact support.");
        } else {
          showMsg("danger", msg);
        }
      },
      complete: function() {
        $btn.prop("disabled", false).text("Verify OTP");
      }
    });
  });

  // ===== HELPER FUNCTIONS =====
  function showMsg(type, text) {
    $("#loginMsg")
      .removeClass()
      .addClass(`alert alert-${type} py-2 text-center`)
      .html(text)
      .fadeIn();
    setTimeout(() => $("#loginMsg").fadeOut(), 3500);
  }

  function startOtpTimer($btn) {
    let seconds = 30;
    $btn.text(`Resend OTP in ${seconds}s`);
    otpTimer = setInterval(() => {
      seconds--;
      $btn.text(`Resend OTP in ${seconds}s`);
      if (seconds <= 0) {
        clearInterval(otpTimer);
        $btn.prop("disabled", false).text("Resend OTP");
      }
    }, 1000);
  }

  function resetOtpForm() {
    $("#otpVerifyForm").addClass("d-none");
    $("#otpRequestForm").trigger("reset");
    $("#otpRequestForm button[type=submit]").prop("disabled", false).text("Send OTP");
  }
});

