
const $ = (id) => document.getElementById(id);

const promptEl = $('prompt');
const generateBtn = $('generate');
const preview = $('preview');

let currentImage = null;
let gallery = JSON.parse(localStorage.getItem('forgeGallery') || '[]');

function updateCount() {
  $('count').textContent = `${promptEl.value.length} / 1500`;
}

promptEl.addEventListener('input', updateCount);

async function checkStatus() {
  const status = $('engine-status');

  try {
    status.textContent = 'Checking connection…';

    const response = await fetch('/api/status');
    if (!response.ok) throw new Error('Server unavailable');

    const data = await response.json();

    status.textContent = data.ready
      ? 'Connected · AI Horde'
      : 'Engine unavailable';

  } catch (error) {
    status.textContent = 'Connection failed';
    console.error(error);
  }
}

function showMessage(message) {
  $('message').textContent = message;
}

function showImage(image) {
  currentImage = image;

  preview.innerHTML = '';

  const img = document.createElement('img');
  img.src = image;
  img.alt = 'Generated game asset';
  img.style.width = '100%';
  img.style.height = '100%';
  img.style.objectFit = 'contain';

  preview.appendChild(img);
  $('result-actions').classList.remove('hidden');
}

function saveToGallery(image, prompt) {
  gallery.unshift({
    image,
    prompt,
    date: new Date().toLocaleDateString()
  });

  gallery = gallery.slice(0, 30);

  localStorage.setItem('forgeGallery', JSON.stringify(gallery));
}

generateBtn.addEventListener('click', async () => {
  const prompt = promptEl.value.trim();

  if (!prompt) {
    showMessage('Please describe the game asset first.');
    return;
  }

  if (prompt.length > 1500) {
    showMessage('Please keep your prompt under 1500 characters.');
    return;
  }

  generateBtn.disabled = true;
  generateBtn.textContent = 'FORGING…';

  showMessage('Generating your game asset. This may take a few minutes.');

  preview.innerHTML = `
    <div class="empty-state">
      <div class="empty-icon">✳</div>
      <h3>Forging your graphic…</h3>
      <p>Waiting for a community GPU.</p>
    </div>
  `;

  $('result-actions').classList.add('hidden');

  try {
    const response = await fetch('/api/generate', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        prompt,
        category: $('assetType').value,
        style: $('style').value
      })
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.error || 'Generation failed.');
    }

    showImage(data.image);
    saveToGallery(data.image, prompt);

    $('result-label').textContent = 'GENERATED · AI HORDE';
    showMessage('Your game asset has been generated!');

  } catch (error) {
    preview.innerHTML = `
      <div class="empty-state">
        <div class="empty-icon">!</div>
        <h3>Generation failed</h3>
        <p>${error.message}</p>
      </div>
    `;

    showMessage(error.message);
  } finally {
    generateBtn.disabled = false;
    generateBtn.innerHTML =
      '<span>✳</span> Generate game asset <span class="arrow">↗</span>';
  }
});

$('download').addEventListener('click', () => {
  if (!currentImage) return;

  const link = document.createElement('a');
  link.href = currentImage;
  link.download = 'forge-ai-graphic.png';
  link.click();
});

function showGallery() {
  const container = $('gallery');

  container.innerHTML = '';

  if (!gallery.length) {
    container.textContent = 'Your gallery is empty. Generate your first asset!';
    return;
  }

  gallery.forEach((item) => {
    const card = document.createElement('div');
    card.className = 'gallery-card';

    const img = document.createElement('img');
    img.src = item.image;
    img.alt = item.prompt;

    const caption = document.createElement('p');
    caption.textContent = item.prompt;

    const date = document.createElement('small');
    date.textContent = item.date;

    card.append(img, caption, date);

    card.addEventListener('click', () => {
      document.querySelectorAll('.nav').forEach(button => {
        button.classList.toggle(
          'active',
          button.dataset.view === 'create'
        );
      });

      $('gallery-view').classList.add('hidden');
      $('create-view').classList.remove('hidden');

      showImage(item.image);
      showMessage('Gallery asset opened.');
    });

    container.appendChild(card);
  });
}

document.querySelectorAll('.nav').forEach(button => {
  button.addEventListener('click', () => {
    const view = button.dataset.view;

    document.querySelectorAll('.nav').forEach(nav => {
      nav.classList.toggle('active', nav === button);
    });

    $('create-view').classList.toggle('hidden', view !== 'create');
    $('gallery-view').classList.toggle('hidden', view !== 'gallery');

    if (view === 'gallery') showGallery();
  });
});

updateCount();
checkStatus();

