$(document).ready(function () {
  console.log("✅ Dashboard Ready");

  // ======================= AUTH CHECK =======================
  const token = localStorage.getItem("accessToken");
  if (!token) return (window.location.href = "/login");
  const headers = { Authorization: `Bearer ${token}` };
// ======================= PROFILE SECTION =======================
console.log("✅ Profile section ready");

// ✅ Default fallback avatar (no local file needed)
const defaultAvatar = "https://cdn-icons-png.flaticon.com/512/149/149071.png";

// ==================== LOAD PROFILE ON DASHBOARD ====================
$.ajax({
  url: "/api/profile/me",
  headers,
  success: (user) => {
    $("#profileName").text(`${user.firstName || ""} ${user.lastName || ""}`.trim() || "My Profile");
    $("#profileAvatar").attr("src", user.avatar || defaultAvatar);
  },
  error: () => console.warn("⚠️ Could not load profile info"),
});

// ==================== UPDATE PROFILE ====================
$(document).on("click", "#btnUpdateProfile", function () {
  $.ajax({
    url: "/api/profile/me",
    headers,
    success: (user) => {
      const modal = `
        <div class="modal fade" id="updateProfileModal" tabindex="-1">
          <div class="modal-dialog modal-dialog-centered">
            <div class="modal-content">
              <div class="modal-header">
                <h5>Update Profile</h5>
                <button class="btn-close" data-bs-dismiss="modal"></button>
              </div>
              <div class="modal-body">
                <form id="updateProfileForm" enctype="multipart/form-data">
                  <div class="text-center mb-3">
                    <img src="${user.avatar || defaultAvatar}" 
                         class="rounded-circle mb-2 border shadow-sm" 
                         width="90" height="90" 
                         style="object-fit: cover;">
                    <input type="file" name="avatar" accept="image/*" class="form-control form-control-sm mt-2">
                  </div>
                  <div class="mb-2"><label>First Name</label>
                    <input name="firstName" class="form-control" value="${user.firstName || ""}">
                  </div>
                  <div class="mb-2"><label>Last Name</label>
                    <input name="lastName" class="form-control" value="${user.lastName || ""}">
                  </div>
                  <div class="mb-2"><label>Email</label>
                    <input name="email" type="email" class="form-control" value="${user.email || ""}">
                  </div>
                  <div class="mb-3"><label>Phone</label>
                    <input name="phone" class="form-control" value="${user.phone || ""}">
                  </div>
                  <button class="btn btn-primary w-100" type="submit">Update</button>
                </form>
              </div>
            </div>
          </div>
        </div>`;
      $("#modalArea").html(modal);
      new bootstrap.Modal(document.getElementById("updateProfileModal")).show();
    },
  });
});

$(document).on("submit", "#updateProfileForm", function (e) {
  e.preventDefault();
  const fd = new FormData(this);

  $.ajax({
    url: "/api/profile/update",
    method: "PUT",
    headers,
    processData: false,
    contentType: false,
    data: fd,
    success: (res) => {
      alert("✅ Profile updated successfully!");
      bootstrap.Modal.getInstance(document.getElementById("updateProfileModal")).hide();

      // ✅ Update profile name and avatar live
      $("#profileName").text(`${res.user.firstName || ""} ${res.user.lastName || ""}`.trim());
      $("#profileAvatar").attr("src", res.user.avatar || defaultAvatar);
    },
    error: (xhr) => alert(xhr.responseJSON?.error || "❌ Failed to update profile"),
  });
});

// ==================== CHANGE PASSWORD ====================
$(document).on("click", "#btnChangePassword", function () {
  const modal = `
    <div class="modal fade" id="changePassModal" tabindex="-1">
      <div class="modal-dialog modal-dialog-centered">
        <div class="modal-content">
          <div class="modal-header">
            <h5>Change Password</h5>
            <button class="btn-close" data-bs-dismiss="modal"></button>
          </div>
          <div class="modal-body">
            <form id="changePasswordForm">
              <div class="mb-2"><label>Old Password</label>
                <input type="password" name="oldPassword" class="form-control" required>
              </div>
              <div class="mb-2"><label>New Password</label>
                <input type="password" name="newPassword" class="form-control" required>
              </div>
              <div class="mb-3"><label>Confirm Password</label>
                <input type="password" name="confirmPassword" class="form-control" required>
              </div>
              <button class="btn btn-primary w-100" type="submit">Change Password</button>
            </form>
          </div>
        </div>
      </div>
    </div>`;
  $("#modalArea").html(modal);
  new bootstrap.Modal(document.getElementById("changePassModal")).show();
});

$(document).on("submit", "#changePasswordForm", function (e) {
  e.preventDefault();
  $.ajax({
    url: "/api/profile/change-password",
    method: "PUT",
    headers,
    data: $(this).serialize(),
    success: (res) => {
      alert(res.message || "✅ Password updated successfully!");
      bootstrap.Modal.getInstance(document.getElementById("changePassModal")).hide();
    },
    error: (xhr) => alert(xhr.responseJSON?.error || "❌ Failed to change password"),
  });
});

// ==================== HELP & SUPPORT ====================
$(document).on("click", "#btnHelpSupport", function () {
  const modal = `
    <div class="modal fade" id="supportModal" tabindex="-1">
      <div class="modal-dialog modal-dialog-centered">
        <div class="modal-content">
          <div class="modal-header">
            <h5>Help & Support</h5>
            <button class="btn-close" data-bs-dismiss="modal"></button>
          </div>
          <div class="modal-body">
            <p class="text-muted">
              For quick assistance, contact us or submit a query below:
            </p>
            <ul class="mb-3">
              <li>📞 <strong>+91 9876543210</strong></li>
              <li>📧 <strong>support@placerly.com</strong></li>
            </ul>
            <hr/>
            <form id="supportForm">
              <div class="mb-2"><label>Name</label>
                <input type="text" name="name" class="form-control" required>
              </div>
              <div class="mb-2"><label>Email</label>
                <input type="email" name="email" class="form-control" required>
              </div>
              <div class="mb-2"><label>Contact Number</label>
                <input type="text" name="contactNumber" class="form-control">
              </div>
              <div class="mb-3"><label>Message</label>
                <textarea name="message" class="form-control" rows="3" required></textarea>
              </div>
              <button class="btn btn-primary w-100" type="submit">Submit Query</button>
            </form>
          </div>
        </div>
      </div>
    </div>`;
  $("#modalArea").html(modal);
  new bootstrap.Modal(document.getElementById("supportModal")).show();
});

$(document).on("submit", "#supportForm", function (e) {
  e.preventDefault();
  $.ajax({
    url: "/api/profile/support",
    method: "POST",
    headers,
    data: $(this).serialize(),
    success: (res) => {
      alert(res.message || "✅ Query submitted successfully!");
      bootstrap.Modal.getInstance(document.getElementById("supportModal")).hide();
    },
    error: (xhr) => alert(xhr.responseJSON?.error || "❌ Failed to submit query"),
  });
});

// ==================== LOGOUT ====================
$(document).on("click", "#btnLogout", function () {
  if (!confirm("Are you sure you want to log out?")) return;
  $.ajax({
    url: "/api/profile/logout",
    method: "POST",
    headers,
    success: () => {
      localStorage.removeItem("accessToken");
      window.location.href = "/login";
    },
  });
});


  // ======================= SIDEBAR NAVIGATION =======================
  $(".nav-link").click(function () {
    $(".nav-link").removeClass("active");
    $(this).addClass("active");
    const section = $(this).data("section");

    $("#dashboard-content").html(`
      <div class="text-center py-5">
        <div class="spinner-border text-primary"></div>
      </div>
    `);

    switch (section) {
      case "overview":
        loadOverview();
        break;
      case "assets":
        loadAssets();
        break;
      case "debts":
        loadDebts();
        break;
      case "insurances":
        loadInsurances();
        break;
        case "utilities":
        loadUtilities();
      break;
      case "transition":
      loadTransition();
       break;
      default:
        $("#dashboard-content").html(
          `<p class="text-center text-muted mt-5">Select a section to begin.</p>`
        );
    }
  });

  // Load default
  loadOverview();

  // ======================= OVERVIEW =======================
 function loadOverview() {
  $.ajax({
    url: "/api/dashboard/user",
    headers,
    success: (res) => {
      const s = res.summary || {};

      // Helper to calculate totals from grouped summary arrays
      const totalCount = (arr) =>
        Array.isArray(arr) ? arr.reduce((a, b) => a + (b.count || 0), 0) : 0;

      // Render the UI
      $("#dashboard-content").html(`
        <div class="row g-3">
          <div class="col-md-3">
            <div class="card p-3 text-center shadow-sm">
              <h6>Assets</h6>
              <h4>${totalCount(s.assets)}</h4>
            </div>
          </div>

          <div class="col-md-3">
            <div class="card p-3 text-center shadow-sm">
              <h6>Debts</h6>
              <h4>${totalCount(s.debts)}</h4>
            </div>
          </div>

          <div class="col-md-3">
            <div class="card p-3 text-center shadow-sm">
              <h6>Insurances</h6>
              <h4>${totalCount(s.insurances)}</h4>
            </div>
          </div>

          <div class="col-md-3">
            <div class="card p-3 text-center shadow-sm">
              <h6>Utilities</h6>
              <h4>${totalCount(s.utilities)}</h4>
            </div>
          </div>
        </div>

        <div class="mt-4 card p-3 shadow-sm">
          <h5 class="fw-bold">Account Overview Chart</h5>
          <canvas id="userChart" height="350"></canvas>
        </div>

        <h5 class="mt-4 fw-bold">Major Organizations</h5>
        <ul class="list-inline">
          ${(res.organizations?.assets || [])
            .slice(0, 8)
            .map(a => `<li class="list-inline-item badge bg-secondary m-1">${a}</li>`)
            .join("")}
        </ul>
      `);

      // Call chart function
      drawUserChart(res.summary);
    },
    error: () =>
      $("#dashboard-content").html(
        `<p class='text-danger text-center mt-4'>Error loading overview</p>`
      ),
  });
}
let overviewChart = null;

function drawUserChart(summary) {
  const canvas = document.getElementById("userChart");
  if (!canvas) return;

  // --- FIXED SIZE ---
  canvas.width = 460;   // you can change size here
  canvas.height = 460;  // keep both same for perfect circle

  const ctx = canvas.getContext("2d");

  if (overviewChart) overviewChart.destroy();

  overviewChart = new Chart(ctx, {
    type: "pie",
    data: {
      labels: ["Assets", "Debts", "Insurances", "Utilities"],
      datasets: [
        {
          data: [
            summary.assets?.reduce((a, b) => a + (b.count || 0), 0) || 0,
            summary.debts?.reduce((a, b) => a + (b.count || 0), 0) || 0,
            summary.insurances?.reduce((a, b) => a + (b.count || 0), 0) || 0,
            summary.utilities?.reduce((a, b) => a + (b.count || 0), 0) || 0,
          ],
          backgroundColor: ["#4e73df", "#e74a3b", "#1cc88a", "#36b9cc"],
          borderWidth: 0,
        },
      ],
    },
    options: {
      responsive: false,           // ❌ stop auto resizing
      maintainAspectRatio: false,  // ❌ prevent it from stretching
      cutout: "40%",               // smaller inner hole
      plugins: {
        legend: {
          position: "bottom",
          labels: { boxWidth: 12 }
        }
      }
    }
  });
}



  // ======================= ASSETS =======================
 // ======================= ASSETS (with Suggestions + CSV + Doc Upload) =======================
function loadAssets() {
  $.ajax({
    url: "/api/assets",
    headers,
    success: (res) => {
      const html = `
        <div class="d-flex flex-wrap justify-content-between align-items-center mb-3 gap-2">
          <h4 class="m-0">Assets</h4>
          <div class="d-flex align-items-center gap-2">
            <select id="filterAssetType" class="form-select form-select-sm" style="min-width:160px">
              <option value="">All Types</option>
              <option value="cash">Cash</option>
              <option value="stock">Stock</option>
            </select>
            <input type="text" id="searchAsset" class="form-control form-control-sm" placeholder="Search by name or institution">
            <input type="file" id="assetCSVInput" accept=".csv" style="display:none" />
            <button class="btn btn-outline-secondary btn-sm" id="btnUploadAssetCSV">📂 Upload CSV</button>
            <button class="btn btn-primary btn-sm" id="btnAddAsset">+ Add</button>
          </div>
        </div>

        <div id="assetSuggestions" class="mb-3"></div>

        <table class="table table-striped text-center align-middle">
          <thead>
            <tr>
              <th>Type</th>
              <th>Name</th>
              <th>Institution</th>
              <th>Balance</th>
              <th>Doc</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            ${
              (res && res.length)
                ? res.map(a => `
                  <tr data-id="${a._id}">
                    <td>${a.type}</td>
                    <td>${a.name}</td>
                    <td>${a.institution}</td>
                    <td>${a.balance}</td>
                    <td>${a.docUrl ? `<a href="${a.docUrl}" target="_blank" rel="noopener">📄</a>` : "-"}</td>
                    <td>
                      <button class="btn btn-warning btn-sm btn-edit-asset">✏️</button>
                      <button class="btn btn-danger btn-sm btn-delete-asset">🗑️</button>
                    </td>
                  </tr>`).join("")
                : `<tr><td colspan="6" class="text-muted">No assets found.</td></tr>`
            }
          </tbody>
        </table>`;
      $("#dashboard-content").html(html);

      // initial suggestions (if API exists)
      renderAssetSuggestions("");
    },
    error: () => alert("❌ Failed to load assets"),
  });
}

// ---- Suggestions (chips) ----
function renderAssetSuggestions(type) {
  let url = "/api/assets/suggestions";
  if (type) url += `?type=${encodeURIComponent(type)}`;

  $.ajax({
    url,
    headers,
    success: (res) => {
      const list = res?.suggestions || [];
      if (!list.length) return $("#assetSuggestions").html("");
      const chips = list.map(s => `<span class="badge rounded-pill bg-secondary me-2 mb-2 asset-suggestion" role="button">${s}</span>`).join("");
      $("#assetSuggestions").html(`<div class="small text-muted mb-1">Suggestions:</div>${chips}`);
    },
    error: () => $("#assetSuggestions").html(""),
  });
}

$(document).on("change", "#filterAssetType", function () {
  const type = $(this).val();
  renderAssetSuggestions(type);
  const q = $("#searchAsset").val().trim();
  if (q) runAssetSearch(q);
});

$(document).on("click", ".asset-suggestion", function () {
  const txt = $(this).text();
  $("#searchAsset").val(txt);
  runAssetSearch(txt);
});

// ---- CSV upload ----
$(document).on("click", "#btnUploadAssetCSV", function () {
  $("#assetCSVInput").click();
});

$(document).on("change", "#assetCSVInput", function () {
  const file = this.files[0];
  if (!file) return;
  const fd = new FormData();
  fd.append("file", file);

  $.ajax({
    url: "/api/assets/bulk-csv",
    method: "POST",
    headers,
    processData: false,
    contentType: false,
    data: fd,
    success: (res) => {
      alert(`✅ ${res.inserted} assets inserted`);
      loadAssets();
    },
    error: (xhr) => alert(xhr.responseJSON?.error || "❌ CSV import failed"),
  });
});

// ---- ADD (with doc upload) ----
$(document).on("click", "#btnAddAsset", function () {
  const modal = `
    <div class="modal fade" id="assetModal" tabindex="-1">
      <div class="modal-dialog modal-dialog-centered">
        <div class="modal-content">
          <div class="modal-header">
            <h5>Add Asset</h5>
            <button type="button" class="btn-close" data-bs-dismiss="modal"></button>
          </div>
          <div class="modal-body">
            <form id="assetForm" enctype="multipart/form-data">
              <div class="mb-2">
                <label>Type</label>
                <select name="type" class="form-control" required>
                  <option value="cash">Cash</option>
                  <option value="stock">Stock</option>
                </select>
              </div>
              <div class="mb-2"><label>Name</label>
                <input type="text" name="name" class="form-control" required>
              </div>
              <div class="mb-2"><label>Institution</label>
                <input type="text" name="institution" class="form-control" required>
              </div>
              <div class="mb-3"><label>Balance</label>
                <input type="number" name="balance" class="form-control" required>
              </div>
              <div class="mb-3">
                <label>Upload Document (optional)</label>
                <input type="file" name="doc" class="form-control" accept=".pdf,.png,.jpg,.jpeg">
              </div>
              <button type="submit" class="btn btn-primary w-100">Save</button>
            </form>
          </div>
        </div>
      </div>
    </div>`;
  $("#modalArea").html(modal);
  new bootstrap.Modal(document.getElementById("assetModal")).show();
});

$(document).on("submit", "#assetForm", function (e) {
  e.preventDefault();
  const fd = new FormData(this);
  $.ajax({
    url: "/api/assets",
    method: "POST",
    headers,
    processData: false,
    contentType: false,
    data: fd,
    success: () => {
      alert("✅ Asset added successfully!");
      bootstrap.Modal.getInstance(document.getElementById("assetModal")).hide();
      loadAssets();
    },
    error: (xhr) => alert(xhr.responseJSON?.error || "❌ Failed to add asset."),
  });
});

// ---- EDIT (with doc upload) ----
$(document).on("click", ".btn-edit-asset", function () {
  const row = $(this).closest("tr");
  const id = row.data("id");
  const type = row.find("td:eq(0)").text().trim();
  const name = row.find("td:eq(1)").text().trim();
  const institution = row.find("td:eq(2)").text().trim();
  const balance = row.find("td:eq(3)").text().trim();

  const modal = `
    <div class="modal fade" id="editAssetModal" tabindex="-1">
      <div class="modal-dialog modal-dialog-centered">
        <div class="modal-content">
          <div class="modal-header">
            <h5>Edit Asset</h5>
            <button type="button" class="btn-close" data-bs-dismiss="modal"></button>
          </div>
          <div class="modal-body">
            <form id="editAssetForm" data-id="${id}" enctype="multipart/form-data">
              <div class="mb-2"><label>Type</label>
                <select name="type" class="form-control">
                  <option value="cash" ${type === "cash" ? "selected" : ""}>Cash</option>
                  <option value="stock" ${type === "stock" ? "selected" : ""}>Stock</option>
                </select>
              </div>
              <div class="mb-2"><label>Name</label>
                <input type="text" name="name" class="form-control" value="${name}">
              </div>
              <div class="mb-2"><label>Institution</label>
                <input type="text" name="institution" class="form-control" value="${institution}">
              </div>
              <div class="mb-3"><label>Balance</label>
                <input type="number" name="balance" class="form-control" value="${balance}">
              </div>
              <div class="mb-3">
                <label>Replace Document (optional)</label>
                <input type="file" name="doc" class="form-control" accept=".pdf,.png,.jpg,.jpeg">
              </div>
              <button type="submit" class="btn btn-primary w-100">Update</button>
            </form>
          </div>
        </div>
      </div>
    </div>`;
  $("#modalArea").html(modal);
  new bootstrap.Modal(document.getElementById("editAssetModal")).show();
});

$(document).on("submit", "#editAssetForm", function (e) {
  e.preventDefault();
  const id = $(this).data("id");
  const fd = new FormData(this);

  $.ajax({
    url: `/api/assets/${id}`,
    method: "PUT",
    headers,
    processData: false,
    contentType: false,
    data: fd,
    success: () => {
      alert("✅ Asset updated successfully!");
      bootstrap.Modal.getInstance(document.getElementById("editAssetModal")).hide();
      loadAssets();
    },
    error: (xhr) => alert(xhr.responseJSON?.error || "❌ Failed to update asset."),
  });
});

// ---- DELETE ----
$(document).on("click", ".btn-delete-asset", function () {
  const id = $(this).closest("tr").data("id");
  if (!confirm("🗑️ Delete this asset?")) return;

  $.ajax({
    url: `/api/assets/${id}`,
    method: "DELETE",
    headers,
    success: () => {
      alert("✅ Asset deleted!");
      loadAssets();
    },
    error: (xhr) => alert(xhr.responseJSON?.error || "❌ Failed to delete asset."),
  });
});

// ---- SEARCH ----
$(document).on("input", "#searchAsset", function () {
  const query = $(this).val().trim();
  if (!query) return loadAssets();
  runAssetSearch(query);
});

function runAssetSearch(query) {
  $.ajax({
    url: `/api/assets/search?query=${encodeURIComponent(query)}`,
    headers,
    success: (res) => {
      const rows = (res || []).map(a => `
        <tr data-id="${a._id}">
          <td>${a.type}</td>
          <td>${a.name}</td>
          <td>${a.institution}</td>
          <td>${a.balance}</td>
          <td>${a.docUrl ? `<a href="${a.docUrl}" target="_blank" rel="noopener">📄</a>` : "-"}</td>
          <td>
            <button class="btn btn-warning btn-sm btn-edit-asset">✏️</button>
            <button class="btn btn-danger btn-sm btn-delete-asset">🗑️</button>
          </td>
        </tr>`).join("");
      $("#dashboard-content tbody").html(rows);
    },
    error: () => alert("Failed to search assets"),
  });
}

// ======================= DEBTS (Suggestions + CSV + Doc Upload) =======================
function loadDebts() {
  $.ajax({
    url: "/api/debts",
    headers,
    success: (res) => {
      const html = `
        <div class="d-flex flex-wrap justify-content-between align-items-center mb-3 gap-2">
          <h4 class="m-0">Debts</h4>
          <div class="d-flex align-items-center gap-2">
            <select id="filterDebtType" class="form-select form-select-sm" style="min-width:160px">
              <option value="">All Types</option>
              <option value="credit-card">Credit Card</option>
              <option value="mortgage">Mortgage</option>
            </select>
            <input type="text" id="searchDebt" class="form-control form-control-sm" placeholder="Search by institution or account name">
            <input type="file" id="debtCSVInput" accept=".csv" style="display:none" />
            <button class="btn btn-outline-secondary btn-sm" id="btnUploadDebtCSV">📂 Upload CSV</button>
            <button class="btn btn-primary btn-sm" id="btnAddDebt">+ Add</button>
          </div>
        </div>

        <div id="debtSuggestions" class="mb-3"></div>

        <table class="table table-striped text-center align-middle">
          <thead>
            <tr>
              <th>Type</th>
              <th>Institution</th>
              <th>Principal</th>
              <th>Outstanding</th>
              <th>Interest (%)</th>
              <th>Due Date</th>
              <th>Doc</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            ${
              (res && res.length)
                ? res.map(d => `
                  <tr data-id="${d._id}">
                    <td>${d.type}</td>
                    <td>${d.institution}</td>
                    <td>${d.principalAmount}</td>
                    <td>${d.outstandingAmount}</td>
                    <td>${d.interestRate}</td>
                    <td data-raw-date="${d.dueDate || ""}">${d.dueDate ? new Date(d.dueDate).toLocaleDateString() : "-"}</td>
                    <td>${d.docUrl ? `<a href="${d.docUrl}" target="_blank" rel="noopener">📄</a>` : "-"}</td>
                    <td>
                      <button class="btn btn-warning btn-sm btn-edit-debt">✏️</button>
                      <button class="btn btn-danger btn-sm btn-delete-debt">🗑️</button>
                    </td>
                  </tr>`).join("")
                : `<tr><td colspan="8" class="text-muted">No debts found.</td></tr>`
            }
          </tbody>
        </table>`;
      $("#dashboard-content").html(html);

      renderDebtSuggestions("");
    },
    error: () =>
      $("#dashboard-content").html(
        `<div class='alert alert-danger text-center'>Failed to load debts</div>`
      ),
  });
}

// ---- Suggestions ----
function renderDebtSuggestions(type) {
  const url = type ? `/api/debts/suggestions?type=${encodeURIComponent(type)}` : "/api/debts/suggestions";
  $.ajax({
    url,
    headers,
    success: (res) => {
      const list = res?.suggestions || [];
      if (!list.length) return $("#debtSuggestions").html("");
      const chips = list.map(s => `<span class="badge rounded-pill bg-secondary me-2 mb-2 debt-suggestion" role="button">${s}</span>`).join("");
      $("#debtSuggestions").html(`<div class="small text-muted mb-1">Suggestions:</div>${chips}`);
    },
    error: () => $("#debtSuggestions").html(""),
  });
}

$(document).on("change", "#filterDebtType", function () {
  const type = $(this).val();
  renderDebtSuggestions(type);
  const q = $("#searchDebt").val().trim();
  if (q) runDebtSearch(q);
});

$(document).on("click", ".debt-suggestion", function () {
  const txt = $(this).text();
  $("#searchDebt").val(txt);
  runDebtSearch(txt);
});

// ---- CSV upload ----
$(document).on("click", "#btnUploadDebtCSV", function () {
  $("#debtCSVInput").click();
});

$(document).on("change", "#debtCSVInput", function () {
  const file = this.files[0];
  if (!file) return;

  const fd = new FormData();
  fd.append("file", file);

  $.ajax({
    url: "/api/debts/bulk-csv",
    method: "POST",
    processData: false,
    contentType: false,
    headers,
    data: fd,
    success: (res) => {
      alert(`✅ ${res.inserted} debts inserted`);
      loadDebts();
    },
    error: (xhr) => alert(xhr.responseJSON?.error || "❌ CSV import failed"),
  });
});

// ---- ADD (doc upload) ----
$(document).on("click", "#btnAddDebt", function () {
  const modal = `
    <div class="modal fade" id="debtModal" tabindex="-1">
      <div class="modal-dialog modal-dialog-centered">
        <div class="modal-content">
          <div class="modal-header"><h5>Add Debt</h5>
            <button type="button" class="btn-close" data-bs-dismiss="modal"></button>
          </div>
          <div class="modal-body">
            <form id="debtForm" enctype="multipart/form-data">
              <div class="mb-2">
                <label>Type</label>
                <select name="type" class="form-control" required>
                  <option value="credit-card">Credit Card</option>
                  <option value="mortgage">Mortgage</option>
                </select>
              </div>
              <div class="mb-2"><label>Institution</label><input type="text" name="institution" class="form-control" required></div>
              <div class="mb-2"><label>Principal Amount</label><input type="number" name="principalAmount" class="form-control" required></div>
              <div class="mb-2"><label>Outstanding Amount</label><input type="number" name="outstandingAmount" class="form-control" required></div>
              <div class="mb-2"><label>Interest Rate (%)</label><input type="number" name="interestRate" class="form-control" required></div>
              <div class="mb-3"><label>Due Date</label><input type="date" name="dueDate" class="form-control" required></div>
              <div class="mb-3">
                <label>Upload Document (optional)</label>
                <input type="file" name="doc" class="form-control" accept=".pdf,.png,.jpg,.jpeg">
              </div>
              <button type="submit" class="btn btn-primary w-100">Save</button>
            </form>
          </div>
        </div>
      </div>
    </div>`;
  $("#modalArea").html(modal);
  new bootstrap.Modal(document.getElementById("debtModal")).show();
});

$(document).on("submit", "#debtForm", function (e) {
  e.preventDefault();
  const fd = new FormData(this);
  $.ajax({
    url: "/api/debts",
    method: "POST",
    headers,
    processData: false,
    contentType: false,
    data: fd,
    success: () => {
      alert("✅ Debt added successfully!");
      bootstrap.Modal.getInstance(document.getElementById("debtModal")).hide();
      loadDebts();
    },
    error: (xhr) => alert(xhr.responseJSON?.error || "❌ Failed to add debt."),
  });
});

// ---- EDIT (doc upload + ISO due date) ----
$(document).on("click", ".btn-edit-debt", function () {
  const row = $(this).closest("tr");
  const id = row.data("id");
  const type = row.find("td:eq(0)").text();
  const institution = row.find("td:eq(1)").text();
  const principal = row.find("td:eq(2)").text();
  const outstanding = row.find("td:eq(3)").text();
  const interest = row.find("td:eq(4)").text();
  const dueISO = row.find("td:eq(5)").data("raw-date");

  const modal = `
    <div class="modal fade" id="editDebtModal" tabindex="-1">
      <div class="modal-dialog modal-dialog-centered">
        <div class="modal-content">
          <div class="modal-header"><h5>Edit Debt</h5>
            <button type="button" class="btn-close" data-bs-dismiss="modal"></button>
          </div>
          <div class="modal-body">
            <form id="editDebtForm" data-id="${id}" enctype="multipart/form-data">
              <div class="mb-2"><label>Type</label>
                <select name="type" class="form-control">
                  <option value="credit-card" ${type === "credit-card" ? "selected" : ""}>Credit Card</option>
                  <option value="mortgage" ${type === "mortgage" ? "selected" : ""}>Mortgage</option>
                </select>
              </div>
              <div class="mb-2"><label>Institution</label><input type="text" name="institution" class="form-control" value="${institution}"></div>
              <div class="mb-2"><label>Principal</label><input type="number" name="principalAmount" class="form-control" value="${principal}"></div>
              <div class="mb-2"><label>Outstanding</label><input type="number" name="outstandingAmount" class="form-control" value="${outstanding}"></div>
              <div class="mb-2"><label>Interest Rate (%)</label><input type="number" name="interestRate" class="form-control" value="${interest}"></div>
              <div class="mb-3"><label>Due Date</label><input type="date" name="dueDate" class="form-control" value="${dueISO || ""}"></div>
              <div class="mb-3">
                <label>Replace Document (optional)</label>
                <input type="file" name="doc" class="form-control" accept=".pdf,.png,.jpg,.jpeg">
              </div>
              <button type="submit" class="btn btn-primary w-100">Update</button>
            </form>
          </div>
        </div>
      </div>
    </div>`;
  $("#modalArea").html(modal);
  new bootstrap.Modal(document.getElementById("editDebtModal")).show();
});

$(document).on("submit", "#editDebtForm", function (e) {
  e.preventDefault();
  const id = $(this).data("id");
  const fd = new FormData(this);

  $.ajax({
    url: `/api/debts/${id}`,
    method: "PUT",
    headers,
    processData: false,
    contentType: false,
    data: fd,
    success: () => {
      alert("✅ Debt updated successfully!");
      bootstrap.Modal.getInstance(document.getElementById("editDebtModal")).hide();
      loadDebts();
    },
    error: (xhr) => alert(xhr.responseJSON?.error || "❌ Failed to update debt."),
  });
});

// ---- DELETE ----
$(document).on("click", ".btn-delete-debt", function () {
  const id = $(this).closest("tr").data("id");
  if (!confirm("🗑️ Delete this debt?")) return;

  $.ajax({
    url: `/api/debts/${id}`,
    method: "DELETE",
    headers,
    success: () => {
      alert("✅ Debt deleted!");
      loadDebts();
    },
    error: (xhr) => alert(xhr.responseJSON?.error || "❌ Failed to delete debt."),
  });
});

// ---- SEARCH ----
$(document).on("input", "#searchDebt", function () {
  const query = $(this).val().trim();
  if (!query) return loadDebts();
  runDebtSearch(query);
});

function runDebtSearch(query) {
  $.ajax({
    url: `/api/debts/search?query=${encodeURIComponent(query)}`,
    headers,
    success: (res) => {
      const rows = (res || []).map(d => `
        <tr data-id="${d._id}">
          <td>${d.type}</td>
          <td>${d.institution}</td>
          <td>${d.principalAmount}</td>
          <td>${d.outstandingAmount}</td>
          <td>${d.interestRate}</td>
          <td data-raw-date="${d.dueDate || ""}">${d.dueDate ? new Date(d.dueDate).toLocaleDateString() : "-"}</td>
          <td>${d.docUrl ? `<a href="${d.docUrl}" target="_blank" rel="noopener">📄</a>` : "-"}</td>
          <td>
            <button class="btn btn-warning btn-sm btn-edit-debt">✏️</button>
            <button class="btn btn-danger btn-sm btn-delete-debt">🗑️</button>
          </td>
        </tr>`).join("");
      $("#dashboard-content tbody").html(rows);
    },
    error: () => alert("❌ Failed to search debts."),
  });
}


  // ======================= INSURANCES =======================
function loadInsurances() {
  $.ajax({
    url: "/api/insurances",
    headers,
    success: (res) => {
      const html = `
        <div class="d-flex flex-wrap justify-content-between align-items-center mb-3 gap-2">
          <h4 class="m-0">Insurances</h4>
          <div class="d-flex align-items-center gap-2">
            <select id="filterInsuranceType" class="form-select form-select-sm" style="min-width:160px">
              <option value="">All Types</option>
              <option value="life">Life</option>
              <option value="home">Home</option>
            </select>
            <input type="text" id="searchInsurance" class="form-control form-control-sm" placeholder="Search by company or policy #">
            <input type="file" id="insuranceCSVInput" accept=".csv" style="display:none" />
            <button class="btn btn-outline-secondary btn-sm" id="btnUploadInsuranceCSV">📂 Upload CSV</button>
            <button class="btn btn-primary btn-sm" id="btnAddInsurance">+ Add</button>
          </div>
        </div>

        <div id="insuranceSuggestions" class="mb-3"></div>

        <table class="table table-striped text-center align-middle">
          <thead>
            <tr>
              <th>Type</th>
              <th>Company</th>
              <th>Policy #</th>
              <th>Coverage</th>
              <th>Premium</th>
              <th>Renewal</th>
              <th>Doc</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            ${
              (res && res.length)
                ? res.map(i => `
                  <tr data-id="${i._id}">
                    <td>${i.type}</td>
                    <td>${i.company}</td>
                    <td>${i.policyNumber || "-"}</td>
                    <td>${i.coverageAmount}</td>
                    <td>${i.premiumAmount}</td>
                    <td data-raw-date="${i.renewalDate || ""}">
                      ${i.renewalDate ? new Date(i.renewalDate).toLocaleDateString() : "-"}
                    </td>
                    <td>${i.docUrl ? `<a href="${i.docUrl}" target="_blank" rel="noopener">📄</a>` : "-"}</td>
                    <td>
                      <button class="btn btn-warning btn-sm btn-ins-edit">✏️</button>
                      <button class="btn btn-danger btn-sm btn-ins-delete">🗑️</button>
                    </td>
                  </tr>`).join("")
                : `<tr><td colspan="8" class="text-muted">No insurances found.</td></tr>`
            }
          </tbody>
        </table>`;
      $("#dashboard-content").html(html);

      // load initial suggestions for "All" (merged list)
      renderInsuranceSuggestions("");
    },
    error: () => alert("❌ Failed to load insurances"),
  });
}

// ---------- Suggestions (chips below the search box) ----------
function renderInsuranceSuggestions(type) {
  const url = type ? `/api/insurances/suggestions?type=${encodeURIComponent(type)}` : "/api/insurances/suggestions";
  $.ajax({
    url,
    headers,
    success: (res) => {
      const list = (res?.suggestions || []);
      if (!list.length) return $("#insuranceSuggestions").html("");
      const chips = list.map(s => `<span class="badge rounded-pill bg-secondary me-2 mb-2 insurance-suggestion" role="button">${s}</span>`).join("");
      $("#insuranceSuggestions").html(`<div class="small text-muted mb-1">Suggestions:</div>${chips}`);
    },
    error: () => $("#insuranceSuggestions").html(""),
  });
}

// change suggestions when type filter changes
$(document).on("change", "#filterInsuranceType", function () {
  const type = $(this).val();
  renderInsuranceSuggestions(type);
  // optional: also filter instantly by type + keep table with server search
  const q = $("#searchInsurance").val().trim();
  if (q) runInsuranceSearch(q);
});

// clicking a suggestion fills search and queries
$(document).on("click", ".insurance-suggestion", function () {
  const txt = $(this).text();
  $("#searchInsurance").val(txt);
  runInsuranceSearch(txt);
});

// ---------- Search ----------
$(document).on("input", "#searchInsurance", function () {
  const query = $(this).val().trim();
  if (!query) return loadInsurances();
  runInsuranceSearch(query);
});

function runInsuranceSearch(query) {
  $.ajax({
    url: `/api/insurances/search?query=${encodeURIComponent(query)}`,
    headers,
    success: (res) => {
      const rows = (res || []).map(i => `
        <tr data-id="${i._id}">
          <td>${i.type}</td>
          <td>${i.company}</td>
          <td>${i.policyNumber || "-"}</td>
          <td>${i.coverageAmount}</td>
          <td>${i.premiumAmount}</td>
          <td data-raw-date="${i.renewalDate || ""}">
            ${i.renewalDate ? new Date(i.renewalDate).toLocaleDateString() : "-"}
          </td>
          <td>${i.docUrl ? `<a href="${i.docUrl}" target="_blank" rel="noopener">📄</a>` : "-"}</td>
          <td>
            <button class="btn btn-warning btn-sm btn-ins-edit">✏️</button>
            <button class="btn btn-danger btn-sm btn-ins-delete">🗑️</button>
          </td>
        </tr>`).join("");
      $("#dashboard-content tbody").html(rows);
    },
    error: () => alert("❌ Failed to search insurances"),
  });
}

// ---------- CSV UPLOAD ----------
$(document).on("click", "#btnUploadInsuranceCSV", function () {
  $("#insuranceCSVInput").click();
});

$(document).on("change", "#insuranceCSVInput", function () {
  const file = this.files[0];
  if (!file) return;
  const fd = new FormData();
  fd.append("file", file);

  $.ajax({
    url: "/api/insurances/bulk-csv",
    method: "POST",
    processData: false,
    contentType: false,
    headers,
    data: fd,
    success: (res) => {
      alert(`✅ ${res.inserted} insurances inserted`);
      loadInsurances();
    },
    error: (xhr) => alert(xhr.responseJSON?.error || "❌ CSV import failed"),
  });
});

// ---------- ADD ----------
$(document).on("click", "#btnAddInsurance", function () {
  const modal = `
    <div class="modal fade" id="insuranceModal" tabindex="-1">
      <div class="modal-dialog modal-dialog-centered">
        <div class="modal-content">
          <div class="modal-header"><h5>Add Insurance</h5>
            <button class="btn-close" data-bs-dismiss="modal"></button>
          </div>
          <div class="modal-body">
            <form id="insuranceForm" enctype="multipart/form-data">
              <div class="mb-2">
                <label>Type</label>
                <select name="type" class="form-control" required>
                  <option value="life">Life</option>
                  <option value="home">Home</option>
                </select>
              </div>
              <div class="mb-2"><label>Company</label>
                <input type="text" name="company" class="form-control" required placeholder="e.g., Aviva">
              </div>
              <div class="mb-2"><label>Policy #</label>
                <input type="text" name="policyNumber" class="form-control" placeholder="Optional">
              </div>
              <div class="mb-2"><label>Coverage Amount</label>
                <input type="number" name="coverageAmount" class="form-control" required>
              </div>
              <div class="mb-2"><label>Premium Amount</label>
                <input type="number" name="premiumAmount" class="form-control" required>
              </div>
              <div class="mb-3"><label>Renewal Date</label>
                <input type="date" name="renewalDate" class="form-control" required>
              </div>
              <div class="mb-3">
                <label>Upload Document (optional)</label>
                <input type="file" name="doc" class="form-control" accept=".pdf,.png,.jpg,.jpeg">
              </div>
              <button type="submit" class="btn btn-primary w-100">Save</button>
            </form>
          </div>
        </div>
      </div>
    </div>`;
  $("#modalArea").html(modal);
  new bootstrap.Modal(document.getElementById("insuranceModal")).show();

  // Preload suggestions when opening add (based on default type)
  renderInsuranceSuggestions("life");
});

$(document).on("submit", "#insuranceForm", function (e) {
  e.preventDefault();
  const fd = new FormData(this);

  $.ajax({
    url: "/api/insurances",
    method: "POST",
    headers,
    processData: false,
    contentType: false,
    data: fd,
    success: () => {
      alert("✅ Insurance added!");
      bootstrap.Modal.getInstance(document.getElementById("insuranceModal")).hide();
      loadInsurances();
    },
    error: (xhr) => alert(xhr.responseJSON?.error || "❌ Failed to add insurance"),
  });
});

// ---------- EDIT ----------
$(document).on("click", ".btn-ins-edit", function () {
  const row = $(this).closest("tr");
  const id = row.data("id");
  const type = row.find("td:eq(0)").text().trim();
  const company = row.find("td:eq(1)").text().trim();
  const policyNumber = row.find("td:eq(2)").text().trim();
  const coverageAmount = row.find("td:eq(3)").text().trim();
  const premiumAmount = row.find("td:eq(4)").text().trim();
  const renewalISO = row.find("td:eq(5)").data("raw-date") || "";

  const modal = `
    <div class="modal fade" id="editInsModal" tabindex="-1">
      <div class="modal-dialog modal-dialog-centered">
        <div class="modal-content">
          <div class="modal-header"><h5>Edit Insurance</h5>
            <button class="btn-close" data-bs-dismiss="modal"></button>
          </div>
          <div class="modal-body">
            <form id="editInsForm" data-id="${id}" enctype="multipart/form-data">
              <div class="mb-2"><label>Type</label>
                <select name="type" class="form-control">
                  <option value="life" ${type === "life" ? "selected" : ""}>Life</option>
                  <option value="home" ${type === "home" ? "selected" : ""}>Home</option>
                </select>
              </div>
              <div class="mb-2"><label>Company</label>
                <input type="text" name="company" class="form-control" value="${company}">
              </div>
              <div class="mb-2"><label>Policy #</label>
                <input type="text" name="policyNumber" class="form-control" value="${policyNumber !== "-" ? policyNumber : ""}">
              </div>
              <div class="mb-2"><label>Coverage Amount</label>
                <input type="number" name="coverageAmount" class="form-control" value="${coverageAmount}">
              </div>
              <div class="mb-2"><label>Premium Amount</label>
                <input type="number" name="premiumAmount" class="form-control" value="${premiumAmount}">
              </div>
              <div class="mb-3"><label>Renewal Date</label>
                <input type="date" name="renewalDate" class="form-control" value="${renewalISO}">
              </div>
              <div class="mb-3">
                <label>Replace Document (optional)</label>
                <input type="file" name="doc" class="form-control" accept=".pdf,.png,.jpg,.jpeg">
              </div>
              <button type="submit" class="btn btn-primary w-100">Update</button>
            </form>
          </div>
        </div>
      </div>
    </div>`;
  $("#modalArea").html(modal);
  new bootstrap.Modal(document.getElementById("editInsModal")).show();
});

$(document).on("submit", "#editInsForm", function (e) {
  e.preventDefault();
  const id = $(this).data("id");

  const fd = new FormData(this);
  $.ajax({
    url: `/api/insurances/${id}`,
    method: "PUT",
    headers,
    processData: false,
    contentType: false,
    data: fd,
    success: () => {
      alert("✅ Insurance updated!");
      bootstrap.Modal.getInstance(document.getElementById("editInsModal")).hide();
      loadInsurances();
    },
    error: (xhr) => alert(xhr.responseJSON?.error || "❌ Failed to update insurance"),
  });
});

// ---------- DELETE ----------
$(document).on("click", ".btn-ins-delete", function () {
  const id = $(this).closest("tr").data("id");
  if (!confirm("🗑️ Delete this insurance?")) return;

  $.ajax({
    url: `/api/insurances/${id}`,
    method: "DELETE",
    headers,
    success: () => {
      alert("✅ Insurance deleted!");
      loadInsurances();
    },
    error: (xhr) => alert(xhr.responseJSON?.error || "❌ Failed to delete insurance"),
  });
});
// ======================= UTILITIES (Filter + Suggestions + CSV + Doc Upload) =======================
function loadUtilities() {
  $.ajax({
    url: "/api/utilities",
    headers,
    success: (res) => {
      const html = `
        <div class="d-flex flex-wrap justify-content-between align-items-center mb-3 gap-2">
          <h4 class="m-0">Utilities</h4>
          <div class="d-flex align-items-center gap-2">
            <select id="filterUtilityType" class="form-select form-select-sm" style="min-width:160px">
              <option value="">All Types</option>
              <option value="energy">Energy</option>
              <option value="water">Water</option>
            </select>
            <input type="text" id="searchUtility" class="form-control form-control-sm" placeholder="Search by provider / account name / number">
            <input type="file" id="utilityCSVInput" accept=".csv" style="display:none" />
            <button class="btn btn-outline-secondary btn-sm" id="btnUploadUtilityCSV">📂 Upload CSV</button>
            <button class="btn btn-primary btn-sm" id="btnAddUtility">+ Add</button>
          </div>
        </div>

        <div id="utilitySuggestions" class="mb-3"></div>

        <table class="table table-striped text-center align-middle">
          <thead>
            <tr>
              <th>Type</th>
              <th>Provider</th>
              <th>Account Name</th>
              <th>Account #</th>
              <th>Bill Amount</th>
              <th>Due Date</th>
              <th>Status</th>
              <th>Doc</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            ${
              (res && res.length)
                ? res.map(u => `
                  <tr data-id="${u._id}">
                    <td>${u.type}</td>
                    <td>${u.provider}</td>
                    <td>${u.accountName || "-"}</td>
                    <td>${u.accountNumber || "-"}</td>
                    <td>${u.billAmount}</td>
                    <td data-raw-date="${u.dueDate || ""}">
                      ${u.dueDate ? new Date(u.dueDate).toLocaleDateString() : "-"}
                    </td>
                    <td>${u.status}</td>
                    <td>${u.docUrl ? `<a href="${u.docUrl}" target="_blank" rel="noopener">📄</a>` : "-"}</td>
                    <td>
                      <button class="btn btn-warning btn-sm btn-edit-utility">✏️</button>
                      <button class="btn btn-danger btn-sm btn-delete-utility">🗑️</button>
                    </td>
                  </tr>`).join("")
                : `<tr><td colspan="9" class="text-muted">No utilities found.</td></tr>`
            }
          </tbody>
        </table>`;
      $("#dashboard-content").html(html);

      // initial suggestions: merged list
      renderUtilitySuggestions("");
    },
    error: () => alert("❌ Failed to load utilities"),
  });
}

// ---- Suggestions (chips) ----
function renderUtilitySuggestions(type) {
  const url = type ? `/api/utilities/suggestions?type=${encodeURIComponent(type)}` : "/api/utilities/suggestions";
  $.ajax({
    url,
    headers,
    success: (res) => {
      const list = res?.suggestions || [];
      if (!list.length) return $("#utilitySuggestions").html("");
      const chips = list.map(s => `<span class="badge rounded-pill bg-secondary me-2 mb-2 utility-suggestion" role="button">${s}</span>`).join("");
      $("#utilitySuggestions").html(`<div class="small text-muted mb-1">Suggestions:</div>${chips}`);
    },
    error: () => $("#utilitySuggestions").html(""),
  });
}

$(document).on("change", "#filterUtilityType", function () {
  const type = $(this).val();
  renderUtilitySuggestions(type);
  const q = $("#searchUtility").val().trim();
  if (q) runUtilitySearch(q);
});

$(document).on("click", ".utility-suggestion", function () {
  const txt = $(this).text();
  $("#searchUtility").val(txt);
  runUtilitySearch(txt);
});

// ---- CSV upload ----
$(document).on("click", "#btnUploadUtilityCSV", function () {
  $("#utilityCSVInput").click();
});

$(document).on("change", "#utilityCSVInput", function () {
  const file = this.files[0];
  if (!file) return;
  const fd = new FormData();
  fd.append("file", file);

  $.ajax({
    url: "/api/utilities/bulk-csv",
    method: "POST",
    processData: false,
    contentType: false,
    headers,
    data: fd,
    success: (res) => {
      alert(`✅ ${res.inserted} utilities inserted`);
      loadUtilities();
    },
    error: (xhr) => alert(xhr.responseJSON?.error || "❌ CSV import failed"),
  });
});

// ---- ADD (doc upload) ----
$(document).on("click", "#btnAddUtility", function () {
  const modal = `
    <div class="modal fade" id="utilityModal" tabindex="-1">
      <div class="modal-dialog modal-dialog-centered">
        <div class="modal-content">
          <div class="modal-header"><h5>Add Utility</h5>
            <button class="btn-close" data-bs-dismiss="modal"></button>
          </div>
          <div class="modal-body">
            <form id="utilityForm" enctype="multipart/form-data">
              <div class="mb-2">
                <label>Type</label>
                <select name="type" class="form-control" required>
                  <option value="energy">Energy</option>
                  <option value="water">Water</option>
                </select>
              </div>
              <div class="mb-2"><label>Provider</label>
                <input type="text" name="provider" class="form-control" required placeholder="e.g., British Gas">
              </div>
              <div class="mb-2"><label>Account Name</label>
                <input type="text" name="accountName" class="form-control" placeholder="Optional">
              </div>
              <div class="mb-2"><label>Account Number</label>
                <input type="text" name="accountNumber" class="form-control" placeholder="Optional">
              </div>
              <div class="mb-2"><label>Bill Amount</label>
                <input type="number" name="billAmount" class="form-control" required>
              </div>
              <div class="mb-2"><label>Due Date</label>
                <input type="date" name="dueDate" class="form-control" required>
              </div>
              <div class="mb-3"><label>Status</label>
                <select name="status" class="form-control" required>
                  <option value="unpaid" selected>Unpaid</option>
                  <option value="paid">Paid</option>
                </select>
              </div>
              <div class="mb-3">
                <label>Upload Document (optional)</label>
                <input type="file" name="doc" class="form-control" accept=".pdf,.png,.jpg,.jpeg">
              </div>
              <button type="submit" class="btn btn-primary w-100">Save</button>
            </form>
          </div>
        </div>
      </div>
    </div>`;
  $("#modalArea").html(modal);
  new bootstrap.Modal(document.getElementById("utilityModal")).show();

  // preload suggestions based on default (energy)
  renderUtilitySuggestions("energy");
});

$(document).on("submit", "#utilityForm", function (e) {
  e.preventDefault();
  const fd = new FormData(this);

  $.ajax({
    url: "/api/utilities",
    method: "POST",
    headers,
    processData: false,
    contentType: false,
    data: fd,
    success: () => {
      alert("✅ Utility added!");
      bootstrap.Modal.getInstance(document.getElementById("utilityModal")).hide();
      loadUtilities();
    },
    error: (xhr) => alert(xhr.responseJSON?.error || "❌ Failed to add utility"),
  });
});

// ---- EDIT (doc upload + editable status) ----
$(document).on("click", ".btn-edit-utility", function () {
  const row = $(this).closest("tr");
  const id = row.data("id");
  const type = row.find("td:eq(0)").text().trim();
  const provider = row.find("td:eq(1)").text().trim();
  const accountName = row.find("td:eq(2)").text().trim();
  const accountNumber = row.find("td:eq(3)").text().trim();
  const billAmount = row.find("td:eq(4)").text().trim();
  const dueISO = row.find("td:eq(5)").data("raw-date") || "";
  const status = row.find("td:eq(6)").text().trim();

  const modal = `
    <div class="modal fade" id="editUtilityModal" tabindex="-1">
      <div class="modal-dialog modal-dialog-centered">
        <div class="modal-content">
          <div class="modal-header"><h5>Edit Utility</h5>
            <button class="btn-close" data-bs-dismiss="modal"></button>
          </div>
          <div class="modal-body">
            <form id="editUtilityForm" data-id="${id}" enctype="multipart/form-data">
              <div class="mb-2"><label>Type</label>
                <select name="type" class="form-control">
                  <option value="energy" ${type === "energy" ? "selected" : ""}>Energy</option>
                  <option value="water" ${type === "water" ? "selected" : ""}>Water</option>
                </select>
              </div>
              <div class="mb-2"><label>Provider</label>
                <input type="text" name="provider" class="form-control" value="${provider}">
              </div>
              <div class="mb-2"><label>Account Name</label>
                <input type="text" name="accountName" class="form-control" value="${accountName !== "-" ? accountName : ""}">
              </div>
              <div class="mb-2"><label>Account Number</label>
                <input type="text" name="accountNumber" class="form-control" value="${accountNumber !== "-" ? accountNumber : ""}">
              </div>
              <div class="mb-2"><label>Bill Amount</label>
                <input type="number" name="billAmount" class="form-control" value="${billAmount}">
              </div>
              <div class="mb-2"><label>Due Date</label>
                <input type="date" name="dueDate" class="form-control" value="${dueISO}">
              </div>
              <div class="mb-3"><label>Status</label>
                <select name="status" class="form-control">
                  <option value="unpaid" ${status === "unpaid" ? "selected" : ""}>Unpaid</option>
                  <option value="paid" ${status === "paid" ? "selected" : ""}>Paid</option>
                </select>
              </div>
              <div class="mb-3">
                <label>Replace Document (optional)</label>
                <input type="file" name="doc" class="form-control" accept=".pdf,.png,.jpg,.jpeg">
              </div>
              <button type="submit" class="btn btn-primary w-100">Update</button>
            </form>
          </div>
        </div>
      </div>
    </div>`;
  $("#modalArea").html(modal);
  new bootstrap.Modal(document.getElementById("editUtilityModal")).show();
});

$(document).on("submit", "#editUtilityForm", function (e) {
  e.preventDefault();
  const id = $(this).data("id");
  const fd = new FormData(this);

  $.ajax({
    url: `/api/utilities/${id}`,
    method: "PUT",
    headers,
    processData: false,
    contentType: false,
    data: fd,
    success: () => {
      alert("✅ Utility updated!");
      bootstrap.Modal.getInstance(document.getElementById("editUtilityModal")).hide();
      loadUtilities();
    },
    error: (xhr) => alert(xhr.responseJSON?.error || "❌ Failed to update utility"),
  });
});

// ---- DELETE ----
$(document).on("click", ".btn-delete-utility", function () {
  const id = $(this).closest("tr").data("id");
  if (!confirm("🗑️ Delete this utility?")) return;

  $.ajax({
    url: `/api/utilities/${id}`,
    method: "DELETE",
    headers,
    success: () => {
      alert("✅ Utility deleted!");
      loadUtilities();
    },
    error: (xhr) => alert(xhr.responseJSON?.error || "❌ Failed to delete utility"),
  });
});

// ---- SEARCH ----
$(document).on("input", "#searchUtility", function () {
  const query = $(this).val().trim();
  if (!query) return loadUtilities();
  runUtilitySearch(query);
});

function runUtilitySearch(query) {
  $.ajax({
    url: `/api/utilities/search?query=${encodeURIComponent(query)}`,
    headers,
    success: (res) => {
      const rows = (res || []).map(u => `
        <tr data-id="${u._id}">
          <td>${u.type}</td>
          <td>${u.provider}</td>
          <td>${u.accountName || "-"}</td>
          <td>${u.accountNumber || "-"}</td>
          <td>${u.billAmount}</td>
          <td data-raw-date="${u.dueDate || ""}">
            ${u.dueDate ? new Date(u.dueDate).toLocaleDateString() : "-"}
          </td>
          <td>${u.status}</td>
          <td>${u.docUrl ? `<a href="${u.docUrl}" target="_blank" rel="noopener">📄</a>` : "-"}</td>
          <td>
            <button class="btn btn-warning btn-sm btn-edit-utility">✏️</button>
            <button class="btn btn-danger btn-sm btn-delete-utility">🗑️</button>
          </td>
        </tr>`).join("");
      $("#dashboard-content tbody").html(rows);
    },
    error: () => alert("❌ Failed to search utilities"),
  });
}
// ======================= TRANSITION (Tabs + CSV + CRUD + Search) =======================
function loadTransition() {
  $.ajax({
    url: "/api/transition",
    headers,
    success: (res) => {
      const execs = res.executors || [];
      const bens  = res.beneficiaries || [];

      const html = `
        <div class="d-flex flex-wrap justify-content-between align-items-center mb-3 gap-2">
          <h4 class="m-0">Transition</h4>
          <div class="d-flex align-items-center gap-2">
            <input type="text" id="searchTransition" class="form-control form-control-sm" placeholder="Search by name / email / phone">
            <input type="file" id="transitionCSVInput" accept=".csv" style="display:none" />
            <button class="btn btn-outline-secondary btn-sm" id="btnUploadTransitionCSV">📂 Upload CSV</button>
            <button class="btn btn-primary btn-sm" id="btnAddExecutor">+ Add Executor</button>
            <button class="btn btn-primary btn-sm" id="btnAddBeneficiary">+ Add Beneficiary</button>
          </div>
        </div>

        <ul class="nav nav-pills mb-3" id="transitionTabs">
          <li class="nav-item">
            <button class="nav-link active" data-bs-toggle="pill" data-bs-target="#tabExecutors" type="button">Executors</button>
          </li>
          <li class="nav-item">
            <button class="nav-link" data-bs-toggle="pill" data-bs-target="#tabBeneficiaries" type="button">Beneficiaries</button>
          </li>
        </ul>

        <div class="tab-content">
          <div class="tab-pane fade show active" id="tabExecutors">
            ${renderTransitionTable(execs, 'executor')}
          </div>
          <div class="tab-pane fade" id="tabBeneficiaries">
            ${renderTransitionTable(bens, 'beneficiary')}
          </div>
        </div>
      `;
      $("#dashboard-content").html(html);
    },
    error: () => {
      $("#dashboard-content").html(
        `<div class='alert alert-danger text-center'>Failed to load transition</div>`
      );
    },
  });
}

function renderTransitionTable(items, roleLabel) {
  return `
    <table class="table table-striped text-center align-middle">
      <thead>
        <tr>
          <th>Name</th>
          <th>Email</th>
          <th>Contact</th>
          <th>Requested</th>
          <th>Approved</th>
          <th>Actions</th>
        </tr>
      </thead>
      <tbody>
        ${
          items.length
            ? items.map(n => `
              <tr data-id="${n._id}" data-role="${n.role}">
                <td>${n.name}</td>
                <td>${n.email}</td>
                <td>${n.contactNumber}</td>
                <td>${n.accessRequested ? "Yes" : "No"}</td>
                <td>${n.accessApproved ? "Yes" : "No"}</td>
                <td>
                  <button class="btn btn-warning btn-sm btn-trn-edit">✏️</button>
                  <button class="btn btn-danger btn-sm btn-trn-delete">🗑️</button>
                </td>
              </tr>`).join("")
            : `<tr><td colspan="6" class="text-muted">No ${roleLabel}s found.</td></tr>`
        }
      </tbody>
    </table>
  `;
}

// ---- CSV upload ----
$(document).on("click", "#btnUploadTransitionCSV", function () {
  $("#transitionCSVInput").click();
});

$(document).on("change", "#transitionCSVInput", function () {
  const file = this.files[0];
  if (!file) return;

  const fd = new FormData();
  fd.append("file", file);

  $.ajax({
    url: "/api/transition/bulk-csv",
    method: "POST",
    headers,
    processData: false,
    contentType: false,
    data: fd,
    success: (res) => {
      alert(`✅ ${res.inserted} records inserted`);
      loadTransition();
    },
    error: (xhr) => alert(xhr.responseJSON?.error || "❌ CSV import failed"),
  });
});

// ---- Search (applies to current tab's table via backend) ----
$(document).on("input", "#searchTransition", function () {
  const q = $(this).val().trim();
  if (!q) return loadTransition();
  $.ajax({
    url: `/api/transition/search?query=${encodeURIComponent(q)}`,
    headers,
    success: (res) => {
      // res is combined list; split by role and render rows
      const execRows = (res || []).filter(n => n.role === "executor").map(n => transitionRow(n)).join("");
      const benRows  = (res || []).filter(n => n.role === "beneficiary").map(n => transitionRow(n)).join("");
      $("#tabExecutors tbody").html(execRows || `<tr><td colspan="6" class="text-muted">No executors found.</td></tr>`);
      $("#tabBeneficiaries tbody").html(benRows || `<tr><td colspan="6" class="text-muted">No beneficiaries found.</td></tr>`);
    },
    error: () => alert("❌ Failed to search transition records"),
  });
});

function transitionRow(n) {
  return `
    <tr data-id="${n._id}" data-role="${n.role}">
      <td>${n.name}</td>
      <td>${n.email}</td>
      <td>${n.contactNumber}</td>
      <td>${n.accessRequested ? "Yes" : "No"}</td>
      <td>${n.accessApproved ? "Yes" : "No"}</td>
      <td>
        <button class="btn btn-warning btn-sm btn-trn-edit">✏️</button>
        <button class="btn btn-danger btn-sm btn-trn-delete">🗑️</button>
      </td>
    </tr>
  `;
}

// ---- Add (two quick-start buttons) ----
$(document).on("click", "#btnAddExecutor", function () {
  openTransitionAddModal("executor");
});
$(document).on("click", "#btnAddBeneficiary", function () {
  openTransitionAddModal("beneficiary");
});

function openTransitionAddModal(defaultRole) {
  const modal = `
    <div class="modal fade" id="trnAddModal" tabindex="-1">
      <div class="modal-dialog modal-dialog-centered">
        <div class="modal-content">
          <div class="modal-header"><h5>Add ${defaultRole === "executor" ? "Executor" : "Beneficiary"}</h5>
            <button class="btn-close" data-bs-dismiss="modal"></button>
          </div>
          <div class="modal-body">
            <form id="trnAddForm">
              <div class="mb-2"><label>Role</label>
                <select name="role" class="form-control" required>
                  <option value="executor" ${defaultRole === "executor" ? "selected" : ""}>Executor</option>
                  <option value="beneficiary" ${defaultRole === "beneficiary" ? "selected" : ""}>Beneficiary</option>
                </select>
              </div>
              <div class="mb-2"><label>Name</label>
                <input type="text" name="name" class="form-control" required>
              </div>
              <div class="mb-2"><label>Email</label>
                <input type="email" name="email" class="form-control" required>
              </div>
              <div class="mb-3"><label>Contact Number</label>
                <input type="text" name="contactNumber" class="form-control" required>
              </div>
              <button type="submit" class="btn btn-primary w-100">Save</button>
            </form>
          </div>
        </div>
      </div>
    </div>`;
  $("#modalArea").html(modal);
  new bootstrap.Modal(document.getElementById("trnAddModal")).show();
}

$(document).on("submit", "#trnAddForm", function (e) {
  e.preventDefault();
  $.ajax({
    url: "/api/transition",
    method: "POST",
    headers,
    data: $(this).serialize(),
    success: () => {
      alert("✅ Added!");
      bootstrap.Modal.getInstance(document.getElementById("trnAddModal")).hide();
      loadTransition();
    },
    error: (xhr) => alert(xhr.responseJSON?.error || "❌ Failed to add record"),
  });
});

// ---- Edit (option C: accessRequested & accessApproved editable) ----
$(document).on("click", ".btn-trn-edit", function () {
  const row = $(this).closest("tr");
  const id   = row.data("id");
  const role = row.data("role");
  const name = row.find("td:eq(0)").text().trim();
  const email = row.find("td:eq(1)").text().trim();
  const contact = row.find("td:eq(2)").text().trim();
  const requested = row.find("td:eq(3)").text().trim() === "Yes";
  const approved  = row.find("td:eq(4)").text().trim() === "Yes";

  const modal = `
    <div class="modal fade" id="trnEditModal" tabindex="-1">
      <div class="modal-dialog modal-dialog-centered">
        <div class="modal-content">
          <div class="modal-header"><h5>Edit ${role === "executor" ? "Executor" : "Beneficiary"}</h5>
            <button class="btn-close" data-bs-dismiss="modal"></button>
          </div>
          <div class="modal-body">
            <form id="trnEditForm" data-id="${id}">
              <div class="mb-2"><label>Role</label>
                <select name="role" class="form-control">
                  <option value="executor" ${role === "executor" ? "selected" : ""}>Executor</option>
                  <option value="beneficiary" ${role === "beneficiary" ? "selected" : ""}>Beneficiary</option>
                </select>
              </div>
              <div class="mb-2"><label>Name</label>
                <input type="text" name="name" class="form-control" value="${name}">
              </div>
              <div class="mb-2"><label>Email</label>
                <input type="email" name="email" class="form-control" value="${email}">
              </div>
              <div class="mb-2"><label>Contact Number</label>
                <input type="text" name="contactNumber" class="form-control" value="${contact}">
              </div>
              <div class="mb-2"><label>Access Requested</label>
                <select name="accessRequested" class="form-control">
                  <option value="false" ${!requested ? "selected" : ""}>No</option>
                  <option value="true"  ${requested ? "selected" : ""}>Yes</option>
                </select>
              </div>
              <div class="mb-3"><label>Access Approved</label>
                <select name="accessApproved" class="form-control">
                  <option value="false" ${!approved ? "selected" : ""}>No</option>
                  <option value="true"  ${approved ? "selected" : ""}>Yes</option>
                </select>
              </div>
              <button type="submit" class="btn btn-primary w-100">Update</button>
            </form>
          </div>
        </div>
      </div>
    </div>`;
  $("#modalArea").html(modal);
  new bootstrap.Modal(document.getElementById("trnEditModal")).show();
});

$(document).on("submit", "#trnEditForm", function (e) {
  e.preventDefault();
  const id = $(this).data("id");
  const body = $(this).serialize();
  $.ajax({
    url: `/api/transition/${id}`,
    method: "PUT",
    headers,
    data: body,
    success: () => {
      alert("✅ Updated!");
      bootstrap.Modal.getInstance(document.getElementById("trnEditModal")).hide();
      loadTransition();
    },
    error: (xhr) => alert(xhr.responseJSON?.error || "❌ Failed to update record"),
  });
});

// ---- Delete ----
$(document).on("click", ".btn-trn-delete", function () {
  const id = $(this).closest("tr").data("id");
  if (!confirm("🗑️ Delete this record?")) return;

  $.ajax({
    url: `/api/transition/${id}`,
    method: "DELETE",
    headers,
    success: () => {
      alert("✅ Deleted!");
      loadTransition();
    },
    error: (xhr) => alert(xhr.responseJSON?.error || "❌ Failed to delete record"),
  });
});

}); // end document ready

