const seed = [
  {
    id: 1,
    title: "Help provide school supplies for local children",
    category: "Education",
    raised: 7200,
    goal: 10000,
    donors: 84,
    image:
      "https://images.unsplash.com/photo-1503676260728-1c00da094a0b?auto=format&fit=crop&w=1200&q=80",
    story:
      "We are raising funds to provide essential school supplies and learning materials to children in our community. Every contribution helps give a child the tools they need to learn."
  },

  {
    id: 2,
    title: "Emergency support for a family rebuilding",
    category: "Emergency",
    raised: 4850,
    goal: 8000,
    donors: 61,
    image:
      "https://images.unsplash.com/photo-1488521787991-ed7bbaae773c?auto=format&fit=crop&w=1200&q=80",
    story:
      "After an unexpected emergency, this family needs help covering immediate living expenses while they get back on their feet. Thank you for helping them through this difficult period."
  },

  {
    id: 3,
    title: "Community project to improve our neighborhood",
    category: "Community",
    raised: 3150,
    goal: 5000,
    donors: 43,
    image:
      "https://images.unsplash.com/photo-1556761175-b413da4baf72?auto=format&fit=crop&w=1200&q=80",
    story:
      "Our community is coming together to improve a shared space and create a safer, more welcoming environment for everyone. Your support can help us reach the finish line."
  }
];

let campaigns =
  JSON.parse(
    localStorage.getItem("giveforward_campaigns") || "null"
  ) || seed;


/* =========================
   CAMPAIGNS
========================= */

function save() {
  localStorage.setItem(
    "giveforward_campaigns",
    JSON.stringify(campaigns)
  );
}

function fmt(number) {
  return "$" +
    Number(number).toLocaleString("en-US");
}

function card(c) {
  const percentage =
    Math.min(
      100,
      (Number(c.raised) / Number(c.goal)) * 100
    );

  const image = c.image || "";

  return `
    <article class="card">

      <a href="campaign.html?id=${encodeURIComponent(c.id)}">

        <div
          class="thumb"
          style="
            background-image:url('${image}');
            background-size:cover;
            background-position:center;
            min-height:220px;
            display:flex;
            align-items:flex-end;
            padding:18px;
          "
        >
          ${
            image
              ? ""
              : `<span>${c.category || "Fundraiser"}</span>`
          }
        </div>

      </a>

      <div class="card-body">

        <div class="kicker">
          ${c.category || "Fundraiser"}
        </div>

        <h3>
          <a href="campaign.html?id=${encodeURIComponent(c.id)}">
            ${c.title}
          </a>
        </h3>

        <div class="bar">
          <i style="width:${percentage}%"></i>
        </div>

        <p>
          <b>${fmt(c.raised)}</b>
          raised of ${fmt(c.goal)}
        </p>

        <p class="muted-text">
          ${c.donors || 0} people have donated
        </p>

      </div>

    </article>
  `;
}

function render(list = campaigns) {
  const element =
    document.getElementById("campaigns");

  if (!element) return;

  element.innerHTML =
    list.length
      ? list.map(card).join("")
      : "<p>No fundraisers found.</p>";
}

function setText(id, text) {
  const element =
    document.getElementById(id);

  if (element) {
    element.textContent = text;
  }
}


/* =========================
   CAMPAIGN PAGE
========================= */

function loadCampaign(id) {
  const campaign =
    campaigns.find(
      c =>
        String(c.id) === String(id)
    );

  if (!campaign) {
    setText("title", "Fundraiser not found");
    setText(
      "story",
      "This fundraiser could not be found."
    );
    return;
  }

  document.title =
    campaign.title +
    " — GiveForward";

  setText("title", campaign.title);
  setText("category", campaign.category);
  setText("story", campaign.story);
  setText("raised", fmt(campaign.raised));
  setText(
    "goal",
    " raised of " + fmt(campaign.goal)
  );

  setText(
    "donors",
    (campaign.donors || 0) +
    " people have donated"
  );

  const percentage =
    Math.min(
      100,
      (Number(campaign.raised) /
        Number(campaign.goal)) *
        100
    );

  const progress =
    document.getElementById("progress");

  if (progress) {
    progress.style.width =
      percentage + "%";
  }

  if (campaign.image) {
    const image =
      document.getElementById(
        "campaign-image"
      );

    if (image) {
      image.style.backgroundImage =
        `url("${campaign.image}")`;

      image.style.backgroundSize =
        "cover";

      image.style.backgroundPosition =
        "center";

      image.textContent = "";
    }
  }
}


/* =========================
   DONATION
========================= */

let selected = 25;

function openDonate() {
  const modal =
    document.getElementById("modal");

  if (modal) {
    modal.classList.add("open");
  }
}

function closeDonate() {
  const modal =
    document.getElementById("modal");

  if (modal) {
    modal.classList.remove("open");
  }
}

function pick(amount) {
  selected = amount;

  const custom =
    document.getElementById("custom");

  if (custom) {
    custom.value = amount;
  }
}

function share() {
  navigator.clipboard
    .writeText(window.location.href)
    .then(() => {
      alert("Campaign link copied!");
    })
    .catch(() => {
      alert(
        "Copy the page URL to share this fundraiser."
      );
    });
}


/* =========================
   PROFILE SIDEBAR
========================= */

function openProfileSidebar() {
  const sidebar =
    document.getElementById(
      "profile-sidebar"
    );

  const overlay =
    document.getElementById(
      "sidebar-overlay"
    );

  if (!sidebar || !overlay) return;

  sidebar.classList.add("open");
  overlay.classList.add("open");

  sidebar.setAttribute(
    "aria-hidden",
    "false"
  );
}

function closeProfileSidebar() {
  const sidebar =
    document.getElementById(
      "profile-sidebar"
    );

  const overlay =
    document.getElementById(
      "sidebar-overlay"
    );

  if (!sidebar || !overlay) return;

  sidebar.classList.remove("open");
  overlay.classList.remove("open");

  sidebar.setAttribute(
    "aria-hidden",
    "true"
  );
}


/* =========================
   AUTH AREA
========================= */

async function updateAuthArea() {
  const authArea =
    document.getElementById(
      "auth-area"
    );

  if (!authArea) return;

  try {

    const {
      data: {
        session
      },
      error
    } =
      await supabase.auth.getSession();

    if (error) {
      console.error(
        "Session check failed:",
        error
      );

      return;
    }


    /* =========================
       LOGGED OUT
    ========================= */

    if (
      !session ||
      !session.user
    ) {

      authArea.innerHTML = `

        <a href="account.html">
          Sign in
        </a>

        <a
          href="create.html"
          class="btn"
        >
          Start a fundraiser
        </a>

      `;

      return;
    }


    /* =========================
       LOGGED IN
    ========================= */

    const user =
      session.user;

    const email =
      user.email ||
      "Account";

    const name =
      user.user_metadata?.full_name ||
      email.split("@")[0] ||
      "Your Account";


    authArea.innerHTML = `

      <button
        id="profile-button"
        class="profile-button"
        type="button"
        aria-label="Open profile menu"
      >

        <span class="profile-button-avatar">
          👤
        </span>

        <span>
          Profile
        </span>

      </button>

      <a
        href="create.html"
        class="btn"
      >
        Start a fundraiser
      </a>

    `;


    /* Put user information into sidebar */

    const sidebarName =
      document.getElementById(
        "sidebar-name"
      );

    const sidebarEmail =
      document.getElementById(
        "sidebar-email"
      );

    if (sidebarName) {
      sidebarName.textContent =
        "Welcome, " + name;
    }

    if (sidebarEmail) {
      sidebarEmail.textContent =
        email;
    }


    /* Profile button */

    const profileButton =
      document.getElementById(
        "profile-button"
      );

    if (profileButton) {
      profileButton.addEventListener(
        "click",
        openProfileSidebar
      );
    }

  } catch (error) {

    console.error(
      "Authentication check failed:",
      error
    );

  }
}


/* =========================
   SIDEBAR EVENTS
========================= */

function setupSidebar() {

  const closeButton =
    document.getElementById(
      "close-sidebar"
    );

  const overlay =
    document.getElementById(
      "sidebar-overlay"
    );

  const signoutButton =
    document.getElementById(
      "sidebar-signout"
    );


  if (closeButton) {
    closeButton.addEventListener(
      "click",
      closeProfileSidebar
    );
  }


  if (overlay) {
    overlay.addEventListener(
      "click",
      closeProfileSidebar
    );
  }


  /* Sign out */

  if (signoutButton) {

    signoutButton.addEventListener(
      "click",
      async function () {

        signoutButton.disabled =
          true;

        signoutButton.textContent =
          "Signing out...";

        const {
          error
        } =
          await supabase.auth.signOut();

        if (error) {

          console.error(
            "Sign out error:",
            error
          );

          alert(
            "Unable to sign out right now."
          );

          signoutButton.disabled =
            false;

          signoutButton.innerHTML =
            "<span>↪</span> Sign out";

          return;
        }

        window.location.href =
          "index.html";

      }
    );
  }
}


/* =========================
   AUTH STATE LISTENER
========================= */

function watchAuthState() {

  if (
    !window.supabase ||
    !supabase.auth
  ) {
    return;
  }

  supabase.auth.onAuthStateChange(
    function (
      event,
      session
    ) {

      console.log(
        "Auth event:",
        event
      );

      updateAuthArea();

    }
  );
}


/* =========================
   PAGE INITIALIZATION
========================= */

document.addEventListener(
  "DOMContentLoaded",
  async function () {

    render();

    setupSidebar();

    await updateAuthArea();

    watchAuthState();


    /* =========================
       SEARCH
    ========================= */

    const search =
      document.getElementById(
        "search"
      );

    if (search) {

      search.addEventListener(
        "input",
        function () {

          const query =
            search.value
              .toLowerCase();

          render(
            campaigns.filter(
              campaign =>
                (
                  campaign.title +
                  " " +
                  campaign.category +
                  " " +
                  campaign.story
                )
                  .toLowerCase()
                  .includes(query)
            )
          );

        }
      );

    }


    /* =========================
       CREATE CAMPAIGN
    ========================= */

    const form =
      document.getElementById(
        "form"
      );

    if (form) {

      form.addEventListener(
        "submit",
        function (event) {

          event.preventDefault();

          const data =
            new FormData(form);

          const campaign = {

            id: Date.now(),

            title:
              data.get("title"),

            category:
              data.get("category"),

            raised: 0,

            goal:
              Number(
                data.get("goal")
              ),

            donors: 0,

            story:
              data.get("story"),

            image:
              data.get("image")

          };

          campaigns.unshift(
            campaign
          );

          save();

          window.location.href =
            "campaign.html?id=" +
            encodeURIComponent(
              campaign.id
            );

        }
      );

    }


    /* =========================
       CAMPAIGN ID
    ========================= */

    const id =
      new URLSearchParams(
        window.location.search
      ).get("id");

    if (id) {
      loadCampaign(id);
    }

  }
);
