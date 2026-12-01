window.sampleCampaigns = [
  {
    id: "1",
    title: "Clean Water Wells for Rural Communities",
    category: "Community",
    goal: 15000,
    raised: 9450,
    donors_count: 142,
    image_url: "https://unsplash.com",
    story: "Access to clean, safe drinking water transforms health and daily life. Your support funds solar-powered boreholes serving over 2,500 residents."
  },
  {
    id: "2",
    title: "Emergency Heart Surgery for Young Maya",
    category: "Medical",
    goal: 25000,
    raised: 18200,
    donors_count: 289,
    image_url: "https://unsplash.com",
    story: "Eight-year-old Maya needs urgent pediatric cardiac surgery. Every dollar goes directly toward her hospital care and recovery."
  },
  {
    id: "3",
    title: "STEM Scholarships & Laptops for Students",
    category: "Education",
    goal: 12000,
    raised: 7800,
    donors_count: 96,
    image_url: "https://unsplash.com",
    story: "Help equip 40 talented students with laptops and tuition grants so they can complete their degrees."
  }
];

function formatUSD(amount) {
  return "$" + Number(amount || 0).toLocaleString("en-US");
}

document.addEventListener("DOMContentLoaded", () => {
  if (document.getElementById("campaigns-grid")) {
    initHomePage();
  }
  if (document.getElementById("create-campaign-form")) {
    initCreatePage();
  }
});

async function initHomePage() {
  const grid = document.getElementById("campaigns-grid");
  let campaigns = [...window.sampleCampaigns];

  try {
    const { data, error } = await supabase
      .from("campaigns")
      .select("*")
      .order("created_at", { ascending: false });

    if (!error && data && data.length > 0) {
      campaigns = data;
    }
  } catch (e) {}

  renderCampaigns(campaigns, grid);

  document.querySelectorAll(".filter-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      document.querySelectorAll(".filter-btn").forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      const cat = btn.dataset.category;
      const filtered = cat === "All"
        ? campaigns
        : campaigns.filter((c) => (c.category || "").toLowerCase() === cat.toLowerCase());
      renderCampaigns(filtered, grid);
    });
  });
}

function renderCampaigns(campaigns, container) {
  if (!campaigns || campaigns.length === 0) {
    container.innerHTML = `<p>No campaigns found in this category.</p>`;
    return;
  }

  container.innerHTML = campaigns.map((c) => {
    const raised = Number(c.raised || 0);
    const goal = Math.max(1, Number(c.goal || 1));
    const pct = Math.min(100, Math.round((raised / goal) * 100));
    const summary = (c.story || c.description || "").slice(0, 110);

    return `
      <div class="card campaign-card">
        <img src="${c.image_url || 'https://unsplash.com'}" alt="${c.title}">
        <div class="campaign-content">
          <span class="campaign-category">${c.category || 'Community'}</span>
          <h3>${c.title}</h3>
          <p>${summary}${summary.length >= 110 ? "..." : ""}</p>
          <div class="progress-bar">
            <div class="progress-fill" style="width: ${pct}%;"></div>
          </div>
          <div class="campaign-stats">
            <span><strong>${formatUSD(raised)}</strong> raised</span>
            <span>of ${formatUSD(goal)}</span>
          </div>
          <a href="campaign.html?id=${encodeURIComponent(c.id)}" class="btn btn-primary" style="width: 100%; margin-top: 1rem; text-align: center;">Donate Now</a>
        </div>
      </div>
    `;
  }).join("");
}

async function initCreatePage() {
  const form = document.getElementById("create-campaign-form");
  const msg = document.getElementById("create-msg");
  const btn = document.getElementById("submit-campaign-btn");

  const { data: { session } } = await supabase.auth.getSession();
  if (!session) {
    msg.style.color = "#b45309";
    msg.innerHTML = `Please <a href="account.html?redirect=create.html">sign in</a> first to publish a campaign.`;
  }

  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    const { data: { session: activeSession } } = await supabase.auth.getSession();
    if (!activeSession) {
      window.location.href = "account.html?redirect=create.html";
      return;
    }

    btn.disabled = true;
    btn.textContent = "Publishing...";
    msg.textContent = "";

    const title = document.getElementById("title").value.trim();
    const category = document.getElementById("category").value;
    const goal = Number(document.getElementById("goal").value);
    const story = document.getElementById("story").value.trim();
    const file = document.getElementById("image").files;

    let imageUrl = "https://unsplash.com";

    if (file) {
      const ext = file.name.split(".").pop();
      const path = `${activeSession.user.id}/${Date.now()}.${ext}`;
      const { error: uploadErr } = await supabase.storage.from("campaign-images").upload(path, file);

      if (uploadErr) {
        msg.style.color = "#dc2626";
        msg.textContent = "Image upload failed: " + uploadErr.message;
        btn.disabled = false;
        btn.textContent = "Publish Campaign";
        return;
      }

      const { data: urlData } = supabase.storage.from("campaign-images").getPublicUrl(path);
      imageUrl = urlData.publicUrl;
    }

    const { data: created, error } = await supabase
      .from("campaigns")
      .insert([{
        user_id: activeSession.user.id,
        title,
        category,
        goal,
        raised: 0,
        donors_count: 0,
        story,
        image_url: imageUrl
      }])
      .select()
      .single();

    btn.disabled = false;
    btn.textContent = "Publish Campaign";

    if (error) {
      msg.style.color = "#dc2626";
      msg.textContent = error.message;
      return;
    }

    window.location.href = `campaign.html?id=${encodeURIComponent(created.id)}`;
  });
    }
                              
