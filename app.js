const supabase = window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

const $ = (id) => document.getElementById(id);
const loginCard = $("loginCard");
const formCard = $("formCard");
const loginForm = $("loginForm");
const loginHint = $("loginHint");
const accountInput = $("account");
const passwordInput = $("password");
const infoForm = $("infoForm");
const formHint = $("formHint");
const groupNicknameInput = $("groupNickname");
const isNewInput = $("isNew");
const logoutBtn = $("logoutBtn");
const meMeta = $("meMeta");

const SESSION_KEY = "ai00_account";

const setHint = (el, msg, kind) => {
  el.textContent = msg || "";
  el.classList.remove("ok", "err");
  if (kind) el.classList.add(kind);
};

const showLoggedIn = () => {
  loginCard.classList.add("hidden");
  formCard.classList.remove("hidden");
};

const showLoggedOut = () => {
  formCard.classList.add("hidden");
  loginCard.classList.remove("hidden");
};

const getSession = () => localStorage.getItem(SESSION_KEY);
const setSession = (account) => localStorage.setItem(SESSION_KEY, account);
const clearSession = () => localStorage.removeItem(SESSION_KEY);

const loadRecord = async (account) => {
  const { data, error } = await supabase
    .from("records")
    .select("group_nickname, is_new, updated_at")
    .eq("account", account)
    .maybeSingle();

  meMeta.textContent = `当前账号：${account}`;

  if (error) {
    setHint(formHint, `加载失败：${error.message}`, "err");
    return;
  }
  if (data) {
    groupNicknameInput.value = data.group_nickname || "";
    isNewInput.checked = !!data.is_new;
    setHint(formHint, "已加载你上次的提交，可直接修改后再次提交。", "");
  } else {
    groupNicknameInput.value = "";
    isNewInput.checked = false;
    setHint(formHint, "暂无提交记录。", "");
  }
};

loginForm.addEventListener("submit", async (e) => {
  e.preventDefault();
  setHint(loginHint, "登录中...", "");

  const account = accountInput.value.trim();
  const password = passwordInput.value;

  const { data, error } = await supabase
    .from("accounts")
    .select("account")
    .eq("account", account)
    .eq("password", password)
    .maybeSingle();

  if (error) {
    setHint(loginHint, `登录失败：${error.message}`, "err");
    return;
  }
  if (!data) {
    setHint(loginHint, "登录失败：账号或密码错误。", "err");
    return;
  }

  setSession(account);
  setHint(loginHint, "登录成功。", "ok");
  showLoggedIn();
  await loadRecord(account);
});

infoForm.addEventListener("submit", async (e) => {
  e.preventDefault();
  setHint(formHint, "提交中...", "");

  const account = getSession();
  if (!account) {
    setHint(formHint, "会话已过期，请重新登录。", "err");
    showLoggedOut();
    return;
  }

  const group_nickname = groupNicknameInput.value.trim();
  const is_new = isNewInput.checked;

  if (!group_nickname) {
    setHint(formHint, "请填写群昵称。", "err");
    return;
  }

  const { error } = await supabase.from("records").upsert(
    { account, group_nickname, is_new, updated_at: new Date().toISOString() },
    { onConflict: "account" }
  );

  if (error) {
    setHint(formHint, `提交失败：${error.message}`, "err");
    return;
  }
  setHint(formHint, "提交成功，已更新记录。", "ok");
});

logoutBtn.addEventListener("click", () => {
  clearSession();
  setHint(loginHint, "", "");
  setHint(formHint, "", "");
  meMeta.textContent = "";
  passwordInput.value = "";
  groupNicknameInput.value = "";
  isNewInput.checked = false;
  showLoggedOut();
});

// 页面加载时检查会话
(async () => {
  const account = getSession();
  if (account) {
    // 验证账号是否仍有效
    const { data } = await supabase
      .from("accounts")
      .select("account")
      .eq("account", account)
      .maybeSingle();

    if (data) {
      showLoggedIn();
      await loadRecord(account);
    } else {
      clearSession();
    }
  }
})();

