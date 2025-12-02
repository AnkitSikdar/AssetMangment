$(document).ready(function () {
  console.log("✅ Admin dashboard loaded");

  const token = localStorage.getItem("accessToken");
  if (!token) return (window.location.href = "/login");
  const headers = { Authorization: `Bearer ${token}` };

  // ===== SIDEBAR NAVIGATION =====
  $(".nav-link").click(function () {
    $(".nav-link").removeClass("active");
    $(this).addClass("active");

    const section = $(this).data("section");
    $("#admin-content").html(`<div class='text-center py-5'><div class='spinner-border text-primary'></div></div>`);

    switch (section) {
      case "overview": loadOverview(); break;
      case "users": loadUsers(); break;
      case "faqs": loadFaqs(); break;
      case "blogs": loadBlogs(); break;
      case "support": loadSupport(); break;
      case "cms": loadCMS(); break;
      case "subscriptions": loadSubscriptions(); break;
      default:
        $("#admin-content").html(`<p class='text-center mt-4 text-muted'>Select a section.</p>`);
    }
  });

  // ===== OVERVIEW =====
  function loadOverview() {
    $.ajax({
      url: "/api/admin/dashboard/overview",
      headers,
      success: (res) => {
        const totals = res?.totals || {};

        $("#admin-content").html(`
          <div class="row g-4">
            <div class="col-md-3">
              <div class="card border-0 shadow-sm p-4 text-center h-100" style="background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);">
                <div class="text-white">
                  <i class="fas fa-users fa-2x mb-2"></i>
                  <h6 class="text-white-50 mb-1">Total Users</h6>
                  <h3 class="fw-bold">${totals.totalUsers || 0}</h3>
                </div>
              </div>
            </div>
            <div class="col-md-3">
              <div class="card border-0 shadow-sm p-4 text-center h-100" style="background: linear-gradient(135deg, #f093fb 0%, #f5576c 100%);">
                <div class="text-white">
                  <i class="fas fa-question-circle fa-2x mb-2"></i>
                  <h6 class="text-white-50 mb-1">Total FAQs</h6>
                  <h3 class="fw-bold">${totals.totalFaqs || 0}</h3>
                </div>
              </div>
            </div>
            <div class="col-md-3">
              <div class="card border-0 shadow-sm p-4 text-center h-100" style="background: linear-gradient(135deg, #4facfe 0%, #00f2fe 100%);">
                <div class="text-white">
                  <i class="fas fa-blog fa-2x mb-2"></i>
                  <h6 class="text-white-50 mb-1">Total Blogs</h6>
                  <h3 class="fw-bold">${totals.totalBlogs || 0}</h3>
                </div>
              </div>
            </div>
            <div class="col-md-3">
              <div class="card border-0 shadow-sm p-4 text-center h-100" style="background: linear-gradient(135deg, #43e97b 0%, #38f9d7 100%);">
                <div class="text-white">
                  <i class="fas fa-headset fa-2x mb-2"></i>
                  <h6 class="text-white-50 mb-1">Support Tickets</h6>
                  <h3 class="fw-bold">${totals.totalTickets || 0}</h3>
                </div>
              </div>
            </div>
          </div>

          <div class="card border-0 shadow-sm p-4 mt-4">
            <h5 class="fw-bold mb-4"><i class="fas fa-chart-bar me-2"></i>Platform Overview</h5>
            <canvas id="adminChart"></canvas>
          </div>
        `);

        setTimeout(() => drawAdminChart(totals), 100);
      },
      error: () => {
        $("#admin-content").html(`<p class='text-center text-danger'>Error loading overview</p>`);
      }
    });
  }

  // ===== FAQ SECTION =====
  function loadFaqs() {
    $.ajax({
      url: "/api/admin/faqs",
      headers,
      success: (faqs) => {
        let html = `
          <div class="d-flex justify-content-between align-items-center mb-4">
            <h5 class="fw-bold mb-0"><i class="fas fa-question-circle me-2 text-primary"></i>FAQ Management</h5>
            <button class="btn btn-primary shadow-sm" id="btnAddFaq">
              <i class="fas fa-plus me-2"></i>Add FAQ
            </button>
          </div>
          <div class="card border-0 shadow-sm">
            <div class="table-responsive">
              <table class="table table-hover align-middle mb-0">
                <thead style="background-color: #f8f9fa;">
                  <tr>
                    <th class="px-4 py-3 fw-semibold text-muted">#</th>
                    <th class="px-4 py-3 fw-semibold text-muted">Question</th>
                    <th class="px-4 py-3 fw-semibold text-muted">Answer</th>
                    <th class="px-4 py-3 fw-semibold text-muted text-end">Actions</th>
                  </tr>
                </thead>
                <tbody>`;

        faqs.forEach((faq, i) => {
          html += `
            <tr>
              <td class="px-4 py-3">${i + 1}</td>
              <td class="px-4 py-3 fw-medium">${faq.question}</td>
              <td class="px-4 py-3 text-muted">${faq.answer.substring(0, 80)}${faq.answer.length > 80 ? '...' : ''}</td>
              <td class="px-4 py-3 text-end">
                <div class="btn-group" role="group">
                  <button class="btn btn-sm btn-outline-primary editFaq" data-id="${faq._id}">
                    <i class="fas fa-edit me-1"></i>Edit
                  </button>
                  <button class="btn btn-sm btn-outline-danger deleteFaq" data-id="${faq._id}">
                    <i class="fas fa-trash-alt me-1"></i>Delete
                  </button>
                </div>
              </td>
            </tr>`;
        });

        html += `</tbody></table></div></div>`;
        $("#admin-content").html(html);
      },
      error: () => {
        $("#admin-content").html(`<p class='text-center text-danger mt-4'>Error loading FAQs.</p>`);
      },
    });
  }

  // ===== USERS SECTION =====
  function loadUsers() {
    $.ajax({
      url: "/api/admin/users",
      headers,
      success: (users) => {
        if (!Array.isArray(users) || users.length === 0) {
          $("#admin-content").html(`<p class='text-center text-muted mt-4'>No users found.</p>`);
          return;
        }

        let table = `
          <div class="d-flex justify-content-between align-items-center mb-4">
            <h5 class="fw-bold mb-0"><i class="fas fa-users me-2 text-primary"></i>User Management</h5>
          </div>
          <div class="card border-0 shadow-sm">
            <div class="table-responsive">
              <table class="table table-hover align-middle mb-0">
                <thead style="background-color: #f8f9fa;">
                  <tr>
                    <th class="px-4 py-3 fw-semibold text-muted">#</th>
                    <th class="px-4 py-3 fw-semibold text-muted">Name</th>
                    <th class="px-4 py-3 fw-semibold text-muted">Email</th>
                    <th class="px-4 py-3 fw-semibold text-muted">Role</th>
                    <th class="px-4 py-3 fw-semibold text-muted">Status</th>
                    <th class="px-4 py-3 fw-semibold text-muted text-end">Actions</th>
                  </tr>
                </thead>
                <tbody>
        `;

        users.forEach((u, i) => {
          const isAdmin = u.role === "admin";
          const statusBadge = u.isBlocked 
            ? `<span class="badge bg-danger">Blocked</span>` 
            : `<span class="badge bg-success">Active</span>`;
          const roleBadge = isAdmin
            ? `<span class="badge" style="background-color: #667eea;">Admin</span>`
            : `<span class="badge bg-secondary">User</span>`;

          table += `
            <tr>
              <td class="px-4 py-3">${i + 1}</td>
              <td class="px-4 py-3 fw-medium">${u.firstName} ${u.lastName}</td>
              <td class="px-4 py-3 text-muted">${u.email}</td>
              <td class="px-4 py-3">${roleBadge}</td>
              <td class="px-4 py-3">${statusBadge}</td>
              <td class="px-4 py-3 text-end">
                ${isAdmin
                  ? `<em class="text-muted small">Restricted</em>`
                  : `
                    <div class="btn-group" role="group">
                      <button class="btn btn-sm btn-outline-info viewUser" data-id="${u._id}">
                        <i class="fas fa-eye me-1"></i>View
                      </button>
                      <button class="btn btn-sm btn-outline-primary editUser" data-id="${u._id}">
                        <i class="fas fa-edit me-1"></i>Edit
                      </button>
                      <button class="btn btn-sm ${u.isBlocked ? 'btn-outline-success' : 'btn-outline-warning'} toggleBlockUser" data-id="${u._id}">
                        <i class="fas ${u.isBlocked ? 'fa-unlock' : 'fa-lock'} me-1"></i>${u.isBlocked ? 'Unblock' : 'Block'}
                      </button>
                      <button class="btn btn-sm btn-outline-danger deleteUser" data-id="${u._id}">
                        <i class="fas fa-trash-alt me-1"></i>Delete
                      </button>
                    </div>
                  `
                }
              </td>
            </tr>
          `;
        });

        table += `</tbody></table></div></div>`;
        $("#admin-content").html(table);
      },
      error: () => $("#admin-content").html(`<p class='text-center text-danger mt-4'>Error loading users.</p>`),
    });
  }

  // ===== BLOGS SECTION =====
  function loadBlogs() {
    $.ajax({
      url: "/api/admin/blogs",
      headers,
      success: (blogs) => {
        let html = `
          <div class="d-flex justify-content-between align-items-center mb-4">
            <h5 class="fw-bold mb-0"><i class="fas fa-blog me-2 text-primary"></i>Blog Management</h5>
            <button class="btn btn-primary shadow-sm" id="btnAddBlog">
              <i class="fas fa-plus me-2"></i>Add Blog
            </button>
          </div>
          <div class="card border-0 shadow-sm">
            <div class="table-responsive">
              <table class="table table-hover align-middle mb-0">
                <thead style="background-color: #f8f9fa;">
                  <tr>
                    <th class="px-4 py-3 fw-semibold text-muted">#</th>
                    <th class="px-4 py-3 fw-semibold text-muted">Title</th>
                    <th class="px-4 py-3 fw-semibold text-muted">Author</th>
                    <th class="px-4 py-3 fw-semibold text-muted">Status</th>
                    <th class="px-4 py-3 fw-semibold text-muted">Created</th>
                    <th class="px-4 py-3 fw-semibold text-muted text-end">Actions</th>
                  </tr>
                </thead>
                <tbody>`;

        blogs.forEach((blog, i) => {
          html += `
            <tr>
              <td class="px-4 py-3">${i + 1}</td>
              <td class="px-4 py-3 fw-medium">${blog.title}</td>
              <td class="px-4 py-3 text-muted">${blog.author?.firstName || "—"}</td>
              <td class="px-4 py-3">
                <span class="badge ${blog.published ? "bg-success" : "bg-secondary"}">
                  ${blog.published ? "Published" : "Draft"}
                </span>
              </td>
              <td class="px-4 py-3 text-muted">${new Date(blog.createdAt).toLocaleDateString()}</td>
              <td class="px-4 py-3 text-end">
                <div class="btn-group" role="group">
                  <button class="btn btn-sm btn-outline-primary editBlog" data-id="${blog._id}">
                    <i class="fas fa-edit me-1"></i>Edit
                  </button>
                  <button class="btn btn-sm btn-outline-danger deleteBlog" data-id="${blog._id}">
                    <i class="fas fa-trash-alt me-1"></i>Delete
                  </button>
                </div>
              </td>
            </tr>`;
        });

        html += `</tbody></table></div></div>`;
        $("#admin-content").html(html);
      },
      error: () => {
        $("#admin-content").html(`<p class='text-center text-danger mt-4'>Error loading blogs.</p>`);
      },
    });
  }

  // ===== SUPPORT SECTION =====
  function loadSupport() {
    $("#admin-content").html(`
      <div class="text-center py-5">
        <div class="spinner-border text-primary"></div>
      </div>`);

    $.ajax({
      url: "/api/admin/support",
      headers,
      success: (tickets) => {
        if (!tickets.length)
          return $("#admin-content").html("<p class='text-center text-muted mt-4'>No support tickets found.</p>");

        let html = `
          <div class="d-flex justify-content-between align-items-center mb-4">
            <h5 class="fw-bold mb-0"><i class="fas fa-headset me-2 text-primary"></i>Support Management</h5>
          </div>
          <div class="card border-0 shadow-sm">
            <div class="table-responsive">
              <table class="table table-hover align-middle mb-0">
                <thead style="background-color: #f8f9fa;">
                  <tr>
                    <th class="px-4 py-3 fw-semibold text-muted">#</th>
                    <th class="px-4 py-3 fw-semibold text-muted">Name</th>
                    <th class="px-4 py-3 fw-semibold text-muted">Email</th>
                    <th class="px-4 py-3 fw-semibold text-muted">Contact</th>
                    <th class="px-4 py-3 fw-semibold text-muted">Status</th>
                    <th class="px-4 py-3 fw-semibold text-muted">Assigned To</th>
                    <th class="px-4 py-3 fw-semibold text-muted text-end">Actions</th>
                  </tr>
                </thead>
                <tbody>`;

        tickets.forEach((t, i) => {
          const statusBadge = t.status === "closed"
            ? "<span class='badge bg-success'>Closed</span>"
            : t.status === "in-progress"
            ? "<span class='badge bg-warning text-dark'>In Progress</span>"
            : "<span class='badge bg-info text-dark'>Open</span>";

          html += `
            <tr>
              <td class="px-4 py-3">${i + 1}</td>
              <td class="px-4 py-3 fw-medium">${t.name}</td>
              <td class="px-4 py-3 text-muted">${t.email}</td>
              <td class="px-4 py-3 text-muted">${t.contactNumber || "—"}</td>
              <td class="px-4 py-3">${statusBadge}</td>
              <td class="px-4 py-3 text-muted">${t.assignedTo ? t.assignedTo.firstName : "—"}</td>
              <td class="px-4 py-3 text-end">
                <div class="btn-group" role="group">
                  <button class="btn btn-sm btn-outline-info viewTicket" data-id="${t._id}">
                    <i class="fas fa-eye me-1"></i>View
                  </button>
                  ${t.status === "open"
                    ? `<button class="btn btn-sm btn-outline-primary assignTicket" data-id="${t._id}">
                        <i class="fas fa-user-check me-1"></i>Assign
                      </button>`
                    : ""
                  }
                  <button class="btn btn-sm btn-outline-danger deleteTicket" data-id="${t._id}">
                    <i class="fas fa-trash-alt me-1"></i>Delete
                  </button>
                </div>
              </td>
            </tr>`;
        });

        html += "</tbody></table></div></div>";
        $("#admin-content").html(html);
      },
      error: () => $("#admin-content").html("<p class='text-center text-danger'>Error loading support tickets.</p>")
    });
  }

  // ===== CMS SECTION =====
  function loadCMS() {
    $("#admin-content").html(`
      <div class="text-center py-5">
        <div class="spinner-border text-primary"></div>
      </div>`);

    $.ajax({
      url: "/api/admin/cms",
      headers,
      success: (pages) => {
        let html = `
          <div class="d-flex justify-content-between align-items-center mb-4">
            <h5 class="fw-bold mb-0"><i class="fas fa-file-alt me-2 text-primary"></i>CMS Management</h5>
            <button class="btn btn-primary shadow-sm" id="btnAddCms">
              <i class="fas fa-plus me-2"></i>Add Page
            </button>
          </div>
          <div class="card border-0 shadow-sm">
            <div class="table-responsive">
              <table class="table table-hover align-middle mb-0">
                <thead style="background-color: #f8f9fa;">
                  <tr>
                    <th class="px-4 py-3 fw-semibold text-muted">#</th>
                    <th class="px-4 py-3 fw-semibold text-muted">Title</th>
                    <th class="px-4 py-3 fw-semibold text-muted">Slug</th>
                    <th class="px-4 py-3 fw-semibold text-muted">Status</th>
                    <th class="px-4 py-3 fw-semibold text-muted">Updated</th>
                    <th class="px-4 py-3 fw-semibold text-muted text-end">Actions</th>
                  </tr>
                </thead>
                <tbody>`;

        if (!pages.length) {
          html += `<tr><td colspan="6" class="text-center text-muted py-4">No CMS pages found.</td></tr>`;
        } else {
          pages.forEach((p, i) => {
            html += `
              <tr>
                <td class="px-4 py-3">${i + 1}</td>
                <td class="px-4 py-3 fw-medium">${p.title}</td>
                <td class="px-4 py-3 text-muted">${p.slug}</td>
                <td class="px-4 py-3">
                  <span class="badge ${p.isActive ? "bg-success" : "bg-secondary"}">
                    ${p.isActive ? "Active" : "Inactive"}
                  </span>
                </td>
                <td class="px-4 py-3 text-muted">${new Date(p.updatedAt).toLocaleDateString()}</td>
                <td class="px-4 py-3 text-end">
                  <div class="btn-group" role="group">
                    <button class="btn btn-sm btn-outline-primary editCms" data-id="${p._id}">
                      <i class="fas fa-edit me-1"></i>Edit
                    </button>
                    <button class="btn btn-sm btn-outline-danger deleteCms" data-id="${p._id}">
                      <i class="fas fa-trash-alt me-1"></i>Delete
                    </button>
                  </div>
                </td>
              </tr>`;
          });
        }

        html += `</tbody></table></div></div>`;
        $("#admin-content").html(html);
      },
      error: () => $("#admin-content").html("<p class='text-center text-danger'>Error loading CMS pages.</p>")
    });
  }

  // ===== SUBSCRIPTIONS SECTION =====
  function loadSubscriptions() {
    $("#admin-content").html(`
      <div class='text-center py-5'>
        <div class='spinner-border text-primary'></div>
      </div>`);

    $.ajax({
      url: "/api/admin/subscriptions",
      headers,
      success: (plans) => {
        let html = `
          <div class="d-flex justify-content-between align-items-center mb-4">
            <h5 class="fw-bold mb-0"><i class="fas fa-crown me-2 text-primary"></i>Subscription Management</h5>
            <button class="btn btn-primary shadow-sm" id="btnAddSub">
              <i class="fas fa-plus me-2"></i>Add Plan
            </button>
          </div>
          <div class="card border-0 shadow-sm">
            <div class="table-responsive">
              <table class="table table-hover align-middle mb-0">
                <thead style="background-color: #f8f9fa;">
                  <tr>
                    <th class="px-4 py-3 fw-semibold text-muted">#</th>
                    <th class="px-4 py-3 fw-semibold text-muted">Name</th>
                    <th class="px-4 py-3 fw-semibold text-muted">Price</th>
                    <th class="px-4 py-3 fw-semibold text-muted">Duration</th>
                    <th class="px-4 py-3 fw-semibold text-muted">Status</th>
                    <th class="px-4 py-3 fw-semibold text-muted text-end">Actions</th>
                  </tr>
                </thead>
                <tbody>
        `;

        plans.forEach((p, i) => {
          html += `
            <tr>
              <td class="px-4 py-3">${i + 1}</td>
              <td class="px-4 py-3 fw-medium">${p.name}</td>
              <td class="px-4 py-3 fw-semibold text-success">₹${p.price}</td>
              <td class="px-4 py-3 text-muted">${p.duration}</td>
              <td class="px-4 py-3">
                <span class="badge ${p.isActive ? "bg-success" : "bg-secondary"}">
                  ${p.isActive ? "Active" : "Inactive"}
                </span>
              </td>
              <td class="px-4 py-3 text-end">
                <div class="btn-group" role="group">
                  <button class="btn btn-sm btn-outline-primary editSub" data-id="${p._id}">
                    <i class="fas fa-edit me-1"></i>Edit
                  </button>
                  <button class="btn btn-sm btn-outline-danger deleteSub" data-id="${p._id}">
                    <i class="fas fa-trash-alt me-1"></i>Delete
                  </button>
                </div>
              </td>
            </tr>
          `;
        });

        html += "</tbody></table></div></div>";
        $("#admin-content").html(html);
      },

      error: () => $("#admin-content").html(`<p class='text-center text-danger'>Error loading plans.</p>`)
    });
  }

  // ===== EVENT HANDLERS =====

  // Edit User
  $(document).on("click", ".editUser", function () {
    const id = $(this).data("id");
    $.ajax({
      url: `/api/admin/users/${id}`,
      headers,
      success: (user) => {
        $("#editUserId").val(user._id);
        $("#editFirstName").val(user.firstName);
        $("#editLastName").val(user.lastName);
        $("#editEmail").val(user.email);
        $("#editPhone").val(user.phone || "");
        $("#editCountry").val(user.country || "");
        new bootstrap.Modal(document.getElementById("editUserModal")).show();
      },
      error: (xhr) => showToast(xhr.responseJSON?.error || "Failed to load user details.", "danger")
    });
  });

  $("#editUserForm").submit(function (e) {
    e.preventDefault();
    const id = $("#editUserId").val();
    const updated = {
      firstName: $("#editFirstName").val(),
      lastName: $("#editLastName").val(),
      email: $("#editEmail").val(),
      phone: $("#editPhone").val(),
      country: $("#editCountry").val(),
    };

    $.ajax({
      url: `/api/admin/users/${id}`,
      method: "PUT",
      headers,
      data: updated,
      success: () => {
        bootstrap.Modal.getInstance(document.getElementById("editUserModal")).hide();
        showToast("User updated successfully", "success");
        loadUsers();
      },
      error: (xhr) => showToast(xhr.responseJSON?.error || "Failed to update user.", "danger")
    });
  });

  // View User Activity
  $(document).on("click", ".viewUser", function () {
    const id = $(this).data("id");
    $("#viewUserDetails").html("");
    $("#userHistoryContent").html(`
      <div class="text-center py-4 text-muted">
        <div class="spinner-border text-primary"></div>
        <p>Loading user activity...</p>
      </div>
    `);

    const modal = new bootstrap.Modal(document.getElementById("viewUserModal"));
    modal.show();

    $.ajax({
      url: `/api/admin/users/${id}`,
      headers,
      success: (user) => {
        $("#viewUserDetails").html(`
          <h5 class="mb-1">${user.firstName} ${user.lastName}</h5>
          <p class="text-muted small mb-2">${user.email}</p>
          <p><b>Country:</b> ${user.country || "—"} | <b>Phone:</b> ${user.phone || "—"}</p>
        `);
      },
    });

    $.ajax({
      url: `/api/admin/users/${id}/history`,
      headers,
      success: (data) => {
        const { assets, debts, insurances, utilities, transitions } = data;
        let html = "";

        const section = (title, items, fields) => {
          if (!items?.length) return `<h6 class="mt-3">${title}</h6><p class='text-muted small'>No records found.</p>`;
          let rows = items.map(item =>
            `<tr>${fields.map(f => `<td>${item[f] || "—"}</td>`).join("")}</tr>`
          ).join("");
          return `
            <h6 class="mt-3">${title}</h6>
            <div class="table-responsive">
              <table class="table table-sm table-bordered align-middle">
                <thead class="table-light"><tr>${fields.map(f => `<th>${f}</th>`).join("")}</tr></thead>
                <tbody>${rows}</tbody>
              </table>
            </div>`;
        };
        html += section("Assets", assets, ["type", "asset", "institution", "balanceAmount"]);
       html += section("Debts", debts, ["type", "debtName", "outstandingAmount"]);
          html += section("Insurances", insurances, ["policyName", "premiumAmount", "coverageAmount"]);
       html += section("Utilities", utilities, ["type", "providerName", "billAmount"]);
       html += section("Transitions", transitions, ["eventName", "eventDate", "place"]);


        $("#userHistoryContent").html(html);
      },
      error: () => $("#userHistoryContent").html(`<p class='text-center text-danger'>Error loading activity.</p>`),
    });
  });

  // Block/Unblock User
  $(document).on("click", ".toggleBlockUser", function () {
    const id = $(this).data("id");
    const unblock = $(this).text().includes("Unblock");

    $.ajax({
      url: `/api/admin/users/${id}/${unblock ? "unblock" : "block"}`,
      method: "PUT",
      headers,
      success: () => {
        showToast(unblock ? "User unblocked" : "User blocked", "success");
        loadUsers();
      },
      error: (xhr) => showToast(xhr.responseJSON?.error || "Action failed", "danger")
    });
  });

  // Delete User
  $(document).on("click", ".deleteUser", function () {
    const id = $(this).data("id");
    if (!confirm("Are you sure? This cannot be undone.")) return;
    $.ajax({
      url: `/api/admin/users/${id}`,
      method: "DELETE",
      headers,
      success: () => {
        showToast("User deleted", "success");
        loadUsers();
      },
      error: (xhr) => showToast(xhr.responseJSON?.error || "Delete failed", "danger")
    });
  });

  // FAQ: Add
  $(document).on("click", "#btnAddFaq", function () {
    $("#faqId").val("");
    $("#faqModalTitle").text("Add FAQ");
    $("#faqQuestion").val("");
    $("#faqAnswer").val("");
    new bootstrap.Modal("#faqModal").show();
  });

  // FAQ: Edit
  $(document).on("click", ".editFaq", function () {
    const id = $(this).data("id");
    $.ajax({
      url: `/api/admin/faqs`,
      headers,
      success: (faqs) => {
        const faq = faqs.find(f => f._id === id);
        if (!faq) return showToast("FAQ not found", "danger");
        $("#faqId").val(faq._id);
        $("#faqModalTitle").text("Edit FAQ");
        $("#faqQuestion").val(faq.question);
        $("#faqAnswer").val(faq.answer);
        new bootstrap.Modal("#faqModal").show();
      },
    });
  });

  // FAQ: Save
  $("#faqForm").submit(function (e) {
    e.preventDefault();
    const id = $("#faqId").val();
    const faq = {
      question: $("#faqQuestion").val(),
      answer: $("#faqAnswer").val(),
    };

    $.ajax({
      url: id ? `/api/admin/faqs/${id}` : "/api/admin/faqs",
      method: id ? "PUT" : "POST",
      headers,
      data: faq,
      success: () => {
        bootstrap.Modal.getInstance(document.getElementById("faqModal")).hide();
        showToast(id ? "FAQ updated" : "FAQ added", "success");
        loadFaqs();
      },
      error: (xhr) => showToast(xhr.responseJSON?.error || "Failed to save FAQ", "danger"),
    });
  });

  // FAQ: Delete
  $(document).on("click", ".deleteFaq", function () {
    const id = $(this).data("id");
    if (!confirm("Are you sure you want to delete this FAQ?")) return;
    $.ajax({
      url: `/api/admin/faqs/${id}`,
      method: "DELETE",
      headers,
      success: () => {
        showToast("FAQ deleted", "success");
        loadFaqs();
      },
      error: () => showToast("Delete failed", "danger"),
    });
  });

  // Blog: Add
  $(document).on("click", "#btnAddBlog", function () {
    $("#blogId").val("");
    $("#blogTitle").val("");
    $("#blogSlug").val("");
    $("#blogExcerpt").val("");
    $("#blogContent").val("");
    $("#blogPublished").prop("checked", false);
    $("#blogModalTitle").text("Add Blog");
    $("#blogCoverPreview").attr("src", "").hide();
    new bootstrap.Modal("#blogModal").show();
  });

  // Blog: Edit
  $(document).on("click", ".editBlog", function () {
    const id = $(this).data("id");
    $.ajax({
      url: `/api/admin/blogs`,
      headers,
      success: (blogs) => {
        const blog = blogs.find((b) => b._id === id);
        if (!blog) return showToast("Blog not found", "danger");

        $("#blogId").val(blog._id);
        $("#blogTitle").val(blog.title);
        $("#blogSlug").val(blog.slug);
        $("#blogExcerpt").val(blog.excerpt);
        $("#blogContent").val(blog.content);
        $("#blogPublished").prop("checked", blog.published);
        $("#blogModalTitle").text("Edit Blog");

        if (blog.coverImage) {
          $("#blogCoverPreview").attr("src", blog.coverImage).show();
        } else {
          $("#blogCoverPreview").hide();
        }

        new bootstrap.Modal("#blogModal").show();
      },
    });
  });

  // Blog: Save
  $("#blogForm").submit(function (e) {
    e.preventDefault();
    const id = $("#blogId").val();

    const formData = new FormData();
    formData.append("title", $("#blogTitle").val());
    formData.append("slug", $("#blogSlug").val());
    formData.append("excerpt", $("#blogExcerpt").val());
    formData.append("content", $("#blogContent").val());
    formData.append("published", $("#blogPublished").is(":checked"));
    const coverFile = $("#blogCover")[0].files[0];
    if (coverFile) formData.append("cover", coverFile);

    $.ajax({
      url: id ? `/api/admin/blogs/${id}` : "/api/admin/blogs",
      method: id ? "PUT" : "POST",
      headers,
      data: formData,
      contentType: false,
      processData: false,
      success: () => {
        bootstrap.Modal.getInstance(document.getElementById("blogModal")).hide();
        showToast(id ? "Blog updated" : "Blog added", "success");
        loadBlogs();
      },
      error: (xhr) => showToast(xhr.responseJSON?.error || "Failed to save blog", "danger"),
    });
  });

  // Blog: Delete
  $(document).on("click", ".deleteBlog", function () {
    const id = $(this).data("id");
    if (!confirm("Are you sure you want to delete this blog?")) return;
    $.ajax({
      url: `/api/admin/blogs/${id}`,
      method: "DELETE",
      headers,
      success: () => {
        showToast("Blog deleted", "success");
        loadBlogs();
      },
      error: () => showToast("Delete failed", "danger"),
    });
  });

  // Support: View Ticket
  $(document).on("click", ".viewTicket", function () {
    const id = $(this).data("id");
    $("#admin-content").html(`
      <div class="text-center py-5">
        <div class="spinner-border text-primary"></div>
      </div>`);

    $.ajax({
      url: `/api/admin/support/${id}`,
      headers,
      success: (ticket) => {
        $("#admin-content").html(`
          <div class="card border-0 shadow-sm p-4">
            <div class="d-flex justify-content-between align-items-center mb-3">
              <h5 class="fw-bold mb-0"><i class="fas fa-ticket-alt me-2"></i>Support Ticket Details</h5>
              <button class="btn btn-outline-secondary btn-sm" id="backToTickets">
                <i class="fas fa-arrow-left me-1"></i>Back
              </button>
            </div>
            <hr>
            <div class="row">
              <div class="col-md-6 mb-3">
                <p class="text-muted mb-1 small">Name</p>
                <p class="fw-semibold">${ticket.name}</p>
              </div>
              <div class="col-md-6 mb-3">
                <p class="text-muted mb-1 small">Email</p>
                <p class="fw-semibold">${ticket.email}</p>
              </div>
              <div class="col-md-6 mb-3">
                <p class="text-muted mb-1 small">Contact Number</p>
                <p class="fw-semibold">${ticket.contactNumber || "—"}</p>
              </div>
              <div class="col-md-6 mb-3">
                <p class="text-muted mb-1 small">Status</p>
                <p>${ticket.status === "closed" ? '<span class="badge bg-success">Closed</span>' : '<span class="badge bg-info">Open</span>'}</p>
              </div>
            </div>
            <div class="mb-3">
              <p class="text-muted mb-1 small">Message</p>
              <div class="p-3 bg-light rounded">${ticket.message}</div>
            </div>
            <hr>
            ${
              ticket.status === "closed"
                ? `<div class="alert alert-success"><strong>Response Sent:</strong><br>${ticket.response}</div>`
                : `
                  <form id="replyForm">
                    <input type="hidden" name="id" value="${ticket._id}">
                    <div class="mb-3">
                      <label class="form-label fw-semibold">Reply to User</label>
                      <textarea name="response" class="form-control" rows="4" required placeholder="Type your response here..."></textarea>
                    </div>
                    <button class="btn btn-success">
                      <i class="fas fa-paper-plane me-2"></i>Send Reply & Close
                    </button>
                    <button type="button" class="btn btn-secondary ms-2" id="backToTickets">
                      <i class="fas fa-times me-1"></i>Cancel
                    </button>
                  </form>
                `
            }
          </div>
        `);
      },
      error: () => showToast("Failed to load ticket details", "danger"),
    });
  });

  // Support: Reply
  $(document).on("submit", "#replyForm", function (e) {
    e.preventDefault();
    const id = $(this).find('input[name="id"]').val();
    const response = $(this).find('textarea[name="response"]').val();

    $.ajax({
      url: `/api/admin/support/${id}/reply`,
      method: "POST",
      headers,
      data: { response },
      success: () => {
        showToast("✅ Reply sent & ticket closed", "success");
        loadSupport();
      },
      error: () => showToast("❌ Failed to send reply", "danger"),
    });
  });

  // Support: Assign
  $(document).on("click", ".assignTicket", function () {
    const id = $(this).data("id");
    $.ajax({
      url: `/api/admin/support/${id}/assign`,
      method: "PUT",
      headers,
      success: () => {
        showToast("🎯 Ticket assigned to you", "success");
        loadSupport();
      },
      error: () => showToast("❌ Failed to assign ticket", "danger"),
    });
  });

  // Support: Delete
  $(document).on("click", ".deleteTicket", function () {
    const id = $(this).data("id");
    if (!confirm("Are you sure you want to delete this ticket?")) return;

    $.ajax({
      url: `/api/admin/support/${id}`,
      method: "DELETE",
      headers,
      success: () => {
        showToast("🗑️ Ticket deleted", "success");
        loadSupport();
      },
      error: () => showToast("❌ Failed to delete ticket", "danger"),
    });
  });

  // Support: Back Button
  $(document).on("click", "#backToTickets", function () {
    loadSupport();
  });

  // CMS: Add
  $(document).on("click", "#btnAddCms", function () {
    $("#cmsId").val("");
    $("#cmsTitle").val("");
    $("#cmsSlug").val("");
    $("#cmsContent").val("");
    $("#cmsActive").prop("checked", true);
    $("#cmsModalTitle").text("Add CMS Page");
    new bootstrap.Modal("#cmsModal").show();
  });

  // CMS: Edit
  $(document).on("click", ".editCms", function () {
    const id = $(this).data("id");
    $.ajax({
      url: "/api/admin/cms",
      headers,
      success: (pages) => {
        const page = pages.find((p) => p._id === id);
        if (!page) return showToast("Page not found", "danger");
        $("#cmsId").val(page._id);
        $("#cmsTitle").val(page.title);
        $("#cmsSlug").val(page.slug);
        $("#cmsContent").val(page.content);
        $("#cmsActive").prop("checked", page.isActive);
        $("#cmsModalTitle").text("Edit CMS Page");
        new bootstrap.Modal("#cmsModal").show();
      },
    });
  });

  // CMS: Save
  $("#cmsForm").submit(function (e) {
    e.preventDefault();
    const id = $("#cmsId").val();
    const cms = {
      title: $("#cmsTitle").val(),
      slug: $("#cmsSlug").val(),
      content: $("#cmsContent").val(),
      isActive: $("#cmsActive").is(":checked"),
    };

    $.ajax({
      url: id ? `/api/admin/cms/${id}` : "/api/admin/cms",
      method: id ? "PUT" : "POST",
      headers,
      data: cms,
      success: () => {
        bootstrap.Modal.getInstance(document.getElementById("cmsModal")).hide();
        showToast(id ? "Page updated" : "Page added", "success");
        loadCMS();
      },
      error: (xhr) => showToast(xhr.responseJSON?.error || "Failed to save page", "danger"),
    });
  });

  // CMS: Delete
  $(document).on("click", ".deleteCms", function () {
    const id = $(this).data("id");
    if (!confirm("Are you sure you want to delete this CMS page?")) return;
    $.ajax({
      url: `/api/admin/cms/${id}`,
      method: "DELETE",
      headers,
      success: () => {
        showToast("CMS page deleted", "success");
        loadCMS();
      },
      error: () => showToast("Delete failed", "danger"),
    });
  });

  // Subscription: Add
  $(document).on("click", "#btnAddSub", function () {
    $("#subId").val("");
    $("#subscriptionModalTitle").text("Add Subscription Plan");
    $("#subName").val("");
    $("#subDescription").val("");
    $("#subPrice").val("");
    $("#subDuration").val("");
    $("#subActive").prop("checked", true);
    new bootstrap.Modal(document.getElementById("subscriptionModal")).show();
  });

  // Subscription: Edit
  $(document).on("click", ".editSub", function () {
    const id = $(this).data("id");
    $.ajax({
      url: "/api/admin/subscriptions",
      headers,
      success: (plans) => {
        const plan = plans.find(p => p._id === id);
        if (!plan) return showToast("Plan not found", "danger");

        $("#subId").val(plan._id);
        $("#subName").val(plan.name);
        $("#subDescription").val(plan.description);
        $("#subPrice").val(plan.price);
        $("#subDuration").val(plan.duration);
        $("#subActive").prop("checked", plan.isActive);

        $("#subscriptionModalTitle").text("Edit Subscription Plan");
        new bootstrap.Modal(document.getElementById("subscriptionModal")).show();
      }
    });
  });

  // Subscription: Save
  $("#subscriptionForm").submit(function (e) {
    e.preventDefault();

    const id = $("#subId").val();
    const data = {
      name: $("#subName").val(),
      description: $("#subDescription").val(),
      price: $("#subPrice").val(),
      duration: $("#subDuration").val(),
      isActive: $("#subActive").is(":checked")
    };

    $.ajax({
      url: id ? `/api/admin/subscriptions/${id}` : "/api/admin/subscriptions",
      method: id ? "PUT" : "POST",
      headers,
      data,
      success: () => {
        bootstrap.Modal.getInstance("#subscriptionModal").hide();
        showToast(id ? "Plan updated" : "Plan added", "success");
        loadSubscriptions();
      },
      error: () => showToast("Failed to save plan", "danger")
    });
  });

  // Subscription: Delete
  $(document).on("click", ".deleteSub", function () {
    const id = $(this).data("id");
    if (!confirm("Delete this plan?")) return;

    $.ajax({
      url: `/api/admin/subscriptions/${id}`,
      method: "DELETE",
      headers,
      success: () => {
        showToast("Plan deleted", "success");
        loadSubscriptions();
      },
      error: () => showToast("Delete failed", "danger")
    });
  });

  // Admin Change Password
  $(document).on("click", "#btnAdminChangePassword", function () {
    const modal = `
      <div class="modal fade" id="adminChangePassModal" tabindex="-1">
        <div class="modal-dialog modal-dialog-centered">
          <div class="modal-content border-0 shadow">
            <div class="modal-header border-0">
              <h5 class="fw-bold"><i class="fas fa-key me-2"></i>Change Password</h5>
              <button class="btn-close" data-bs-dismiss="modal"></button>
            </div>
            <div class="modal-body p-4">
              <form id="adminChangePasswordForm">
                <div class="mb-3">
                  <label class="form-label fw-semibold">Old Password</label>
                  <input type="password" name="oldPassword" class="form-control" required>
                </div>
                <div class="mb-3">
                  <label class="form-label fw-semibold">New Password</label>
                  <input type="password" name="newPassword" class="form-control" required>
                </div>
                <div class="mb-4">
                  <label class="form-label fw-semibold">Confirm Password</label>
                  <input type="password" name="confirmPassword" class="form-control" required>
                </div>
                <button class="btn btn-primary w-100" type="submit">
                  <i class="fas fa-check me-2"></i>Change Password
                </button>
              </form>
            </div>
          </div>
        </div>
      </div>`;
    $("#admin-content").append(modal);
    new bootstrap.Modal(document.getElementById("adminChangePassModal")).show();
  });

  // Logout
  $(document).on("click", "#btnLogout", function () {
    $.post("/api/profile/logout", {}, () => {
      localStorage.removeItem("accessToken");
      window.location.href = "/login";
    });
  });

  // Toast Helper
  function showToast(message, type = "info") {
    const icons = {
      success: "fa-check-circle",
      danger: "fa-exclamation-circle",
      warning: "fa-exclamation-triangle",
      info: "fa-info-circle"
    };

    const toast = $(`
      <div class="position-fixed top-0 end-0 p-3" style="z-index:9999;">
        <div class="toast align-items-center text-bg-${type} border-0 show shadow-lg">
          <div class="d-flex">
            <div class="toast-body">
              <i class="fas ${icons[type]} me-2"></i>${message}
            </div>
            <button type="button" class="btn-close btn-close-white me-2 m-auto" data-bs-dismiss="toast"></button>
          </div>
        </div>
      </div>
    `);
    $("body").append(toast);
    setTimeout(() => toast.fadeOut(500, () => toast.remove()), 3000);
  }

  // Chart Drawing Function
  function drawAdminChart(totals) {
    const canvas = document.getElementById("adminChart");
    if (!canvas) {
      console.warn("Retrying chart load...");
      return setTimeout(() => drawAdminChart(totals), 50);
    }

    canvas.style.width = "100%";
    canvas.style.height = "350px";

    const ctx = canvas.getContext("2d");
    if (!ctx) {
      console.error("Canvas context missing, retrying...");
      return setTimeout(() => drawAdminChart(totals), 50);
    }

    if (window.adminChart) {
      try { window.adminChart.destroy(); }
      catch (e) { console.error("Destroy error:", e); }
    }

    console.log("Drawing chart now...");

    window.adminChart = new Chart(ctx, {
      type: "bar",
      data: {
        labels: ["Users", "FAQs", "Blogs", "Tickets"],
        datasets: [{
          label: "Platform Overview",
          data: [
            totals.totalUsers ?? 0,
            totals.totalFaqs ?? 0,
            totals.totalBlogs ?? 0,
            totals.totalTickets ?? 0
          ],
          backgroundColor: [
            "rgba(102, 126, 234, 0.8)",
            "rgba(240, 147, 251, 0.8)",
            "rgba(79, 172, 254, 0.8)",
            "rgba(67, 233, 123, 0.8)"
          ],
          borderColor: [
            "rgb(102, 126, 234)",
            "rgb(240, 147, 251)",
            "rgb(79, 172, 254)",
            "rgb(67, 233, 123)"
          ],
          borderWidth: 2,
          borderRadius: 8
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: {
            display: false
          }
        },
        scales: { 
          y: { 
            beginAtZero: true,
            grid: {
              color: 'rgba(0, 0, 0, 0.05)'
            }
          },
          x: {
            grid: {
              display: false
            }
          }
        }
      }
    });
  }

  // Load default view
  loadOverview();
});