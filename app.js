const sampleCampaigns = [
  {
    id: "1",
    title: "Clean Water Borehole for Ikorodu Community",
    category: "Community",
    organizer: "Amina Yusuf",
    goal: 1500000,
    raised: 980000,
    donors_count: 64,
    image_url: "https://images.unsplash.com/photo-1541544537156-7627a7a4aa1c?auto=format&fit=crop&w=900&q=80",
    description: "Help us drill and install a solar-powered clean water borehole serving over 1,200 residents in Ikorodu."
  },
  {
    id: "2",
    title: "Emergency Heart Surgery for Little Chinedu",
    category: "Medical",
    organizer: "Ngozi Okafor",
    goal: 3000000,
    raised: 2150000,
    donors_count: 142,
    image_url: "https://images.unsplash.com/photo-1516549655169-df83a0774514?auto=format&fit=crop&w=900&q=80",
    description: "Support 6-year-old Chinedu's urgent corrective heart procedure and post-operative recovery."
  },
  {
    id: "3",
    title: "Tech Laptops & Coding Bootcamp for Secondary Students",
    category: "Education",
    organizer: "Tunde Adeyemi",
    goal: 2000000,
    raised: 1240000,
    donors_count: 89,
    image_url: "https://images.unsplash.com/photo-1509062522246-3755977927d7?auto=format&fit=crop&w=900&q=80",
    description: "Equipping 40 public secondary school students with refurbished laptops and 12 weeks of web development training."
  }
];

function formatCurrency(amount) {
  return "₦" + Number(amount || 0).toLocaleString("en-NG");
}

function renderCampaignCards(campaigns, container) {
  if (!container) return;
  if (!campaigns || campaigns.length === 0) {
    container.innerHTML = "<p>No campaigns found in this category.</p>";
    return;
  }

  container.innerHTML = campaigns.map(c => {
    const raised = Number(c.raised || 0);
    const goal = Number(c.goal || 1);
    const percent = Math.min(100, Math.round((raised / goal) * 100));
    const img = c.image_url || "https://images.unsplash.com/photo-1532629345422-7515f3d16bb6?auto=format&fit=crop&w=900&q=80";

    return `
      <article class="card campaign-card">
        <img src="${img}" alt="${c.title}" class="card-img" />
        <div class="card-body">
          <span class="badge">${c.category || "General"}</span>
          <h3><a href="campaign.html?id=${encodeURIComponent(c.id)}">${c.title}</a></h3>
          <p class="card-desc">${(c.description || "").slice(0, 110)}${(c.description || "").length > 110 ? "..." : ""}</p>
          <div class="progress-bar">
            <div class="progress-fill" style="width: ${percent}%;"></div>
          </div>
          <div class="card-stats">
            <span><strong>${formatCurrency(raised)}</strong> raised</span>
            <span>${percent}%</span>
          </div>
          <a href="campaign.html?id=${encodeURIComponent(c.id)}" class="btn btn-primary btn-block">Donate Now</a>
        </div>
      </article>
    `;
  }).join("");
}

async function initHomePage() {
  const grid = document.getElementById("campaigns-grid");
  if (!grid) return;

  let allCampaigns = [...sampleCampaigns];

  try {
    if (window.supabaseClient) {
      const { data, error } = await window.supabaseClient
        .from("campaigns")
        .select("*")
        .order("created_at", { ascending: false });

      if (!error && data && data.length > 0) {
        allCampaigns = data;
      }
    }
  } catch (err) {
    console.warn("Using sample campaigns:", err);
  }

  renderCampaignCards(allCampaigns, grid);

  const filterButtons = document.querySelectorAll("[data-category]");
  filterButtons.forEach(btn => {
    btn.addEventListener("click", () => {
      filterButtons.forEach(b => b.classList.remove("active"));
      btn.classList.add("active");
      const cat = btn.dataset.category;
      if (!cat || cat === "All") {
        renderCampaignCards(allCampaigns, grid);
      } else {
        const filtered = allCampaigns.filter(c => (c.category || "").toLowerCase() === cat.toLowerCase());
        renderCampaignCards(filtered, grid);
      }
    });
  });
}

async function initCreatePage() {
  const form = document.getElementById("create-campaign-form");
  if (!form) return;

  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    const submitBtn = form.querySelector('button[type="submit"]');
    if (submitBtn) {
      submitBtn.disabled = true;
      submitBtn.textContent = "Publishing...";
    }

    try {
      if (!window.supabaseClient) {
        throw new Error("Supabase client is not initialized.");
      }

      const { data: authData } = await window.supabaseClient.auth.getUser();
      const user = authData?.user;
      if (!user) {
        alert("Please sign in to your GiveFarward account before creating a campaign.");
        window.location.href = "account.html";
        return;
      }

      const title = document.getElementById("title").value.trim();
      const category = document.getElementById("category").value;
      const goal = Number(document.getElementById("goal").value);
      const description = document.getElementById("description").value.trim();
      const imageInput = document.getElementById("image");

      let imageUrl = "https://images.unsplash.com/photo-1532629345422-7515f3d16bb6?auto=format&fit=crop&w=900&q=80";

      if (imageInput && imageInput.files && imageInput.files[0]) {
        const file = imageInput.files[0];
        if (file.size > 5 * 1024 * 1024) {
          throw new Error("Cover image must be under 5MB.");
        }

        const ext = file.name.split(".").pop();
        const filePath = `${user.id}/${Date.now()}.${ext}`;

        const { error: uploadError } = await window.supabaseClient.storage
          .from("campaign-images")
          .upload(filePath, file, { upsert: true });

        if (uploadError) {
          throw new Error(`Image upload failed (${uploadError.message}). Ensure the 'campaign-images' public bucket exists in Supabase Storage.`);
        }

        const { data: publicUrlData } = window.supabaseClient.storage
          .from("campaign-images")
          .getPublicUrl(filePath);

        if (publicUrlData?.publicUrl) {
          imageUrl = publicUrlData.publicUrl;
        }
      }

      const { data: inserted, error: insertError } = await window.supabaseClient
        .from("campaigns")
        .insert([{
          user_id: user.id,
          title,
          category,
          goal,
          raised: 0,
          donors_count: 0,
          description,
          image_url: imageUrl,
          organizer: user.user_metadata?.full_name || user.email
        }])
        .select()
        .single();

      if (insertError) throw insertError;

      window.location.href = `campaign.html?id=${encodeURIComponent(inserted.id)}`;
    } catch (err) {
      alert("Could not create campaign: " + err.message);
      if (submitBtn) {
        submitBtn.disabled = false;
        submitBtn.textContent = "Launch Campaign";
      }
    }
  });
}

document.addEventListener("DOMContentLoaded", () => {
  initHomePage();
  initCreatePage();
});
    
