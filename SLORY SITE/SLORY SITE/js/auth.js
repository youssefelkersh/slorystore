
const auth = window.slorySupabase;

// عرض الرسائل
function showAuthMessage(form, message, success = false) {
  let box = form.querySelector(".auth-message");

  if (!box) {
    box = document.createElement("p");
    box.className = "auth-message";
    box.style.cssText = `
      margin-top: 15px;
      font-size: 13px;
      line-height: 1.7;
      text-align: center;
    `;
    form.appendChild(box);
  }

  box.style.color = success ? "#c8a85b" : "#ff7777";
  box.textContent = message;
}

// التأكد من اتصال Supabase
if (!auth) {
  console.error("Supabase client was not initialized.");
  alert("Connection error: Supabase is not loaded. Check your script files.");
} else {
  console.log("SLORY Supabase connected successfully.");
}

// إنشاء حساب
const registerForm = document.getElementById("registerForm");

if (registerForm) {
  registerForm.addEventListener("submit", async function(e) {
    e.preventDefault();

    if (!auth) {
      showAuthMessage(registerForm, "Connection error. Please refresh the page.");
      return;
    }

    const name = document.getElementById("name").value.trim();
    const email = document.getElementById("email").value.trim();
    const phone = document.getElementById("phone").value.trim();
    const password = document.getElementById("password").value;
    const confirmPassword = document.getElementById("confirmPassword").value;

    const button = registerForm.querySelector('button[type="submit"]');

    if (password !== confirmPassword) {
      showAuthMessage(registerForm, "كلمتا المرور غير متطابقتين.");
      return;
    }

    if (password.length < 8) {
      showAuthMessage(registerForm, "كلمة المرور يجب أن تكون 8 أحرف على الأقل.");
      return;
    }

    button.disabled = true;
    button.textContent = "CREATING ACCOUNT...";

    try {
      const { data, error } = await auth.auth.signUp({
        email: email,
        password: password,
        options: {
          data: {
            full_name: name,
            phone: phone
          }
        }
      });

      if (error) throw error;

      if (data.session) {
        showAuthMessage(
          registerForm,
          "تم إنشاء حسابك بنجاح! جاري تحويلك...",
          true
        );

        setTimeout(() => {
          window.location.href = "index.html";
        }, 1500);

      } else {
        showAuthMessage(
          registerForm,
          "تم إنشاء الحساب! راجع بريدك الإلكتروني لتأكيد الحساب.",
          true
        );

        button.disabled = false;
        button.textContent = "CREATE ACCOUNT";
      }

    } catch (error) {
      console.error("Registration error:", error);

      showAuthMessage(
        registerForm,
        "حدث خطأ: " + (error.message || "تعذر إنشاء الحساب.")
      );

      button.disabled = false;
      button.textContent = "CREATE ACCOUNT";
    }
  });
}

// تسجيل الدخول
const loginForm = document.getElementById("loginForm");

if (loginForm) {
  loginForm.addEventListener("submit", async function(e) {
    e.preventDefault();

    if (!auth) {
      showAuthMessage(loginForm, "Connection error. Please refresh the page.");
      return;
    }

    const email = document.getElementById("email").value.trim();
    const password = document.getElementById("password").value;
    const button = loginForm.querySelector('button[type="submit"]');

    button.disabled = true;
    button.textContent = "PLEASE WAIT...";

    try {
      const { error } = await auth.auth.signInWithPassword({
        email,
        password
      });

      if (error) throw error;

      showAuthMessage(loginForm, "تم تسجيل الدخول بنجاح!", true);

      setTimeout(() => {
        window.location.href = "index.html";
      }, 1000);

    } catch (error) {
      console.error("Login error:", error);
      showAuthMessage(loginForm, "خطأ: " + error.message);
      button.disabled = false;
      button.textContent = "SIGN IN";
    }
  });
}

// استعادة كلمة المرور
const forgotPassword = document.getElementById("forgotPassword");

if (forgotPassword) {
  forgotPassword.addEventListener("click", async function(e) {
    e.preventDefault();

    const email = document.getElementById("email").value.trim();

    if (!email) {
      alert("اكتب الإيميل الأول.");
      return;
    }

    try {
      const { error } = await auth.auth.resetPasswordForEmail(email, {
        redirectTo: window.location.origin + "/login.html"
      });

      if (error) throw error;

      alert("تم إرسال رابط استعادة كلمة المرور إلى بريدك.");

    } catch (error) {
      console.error("Password reset error:", error);
      alert(error.message);
    }
  });
}
