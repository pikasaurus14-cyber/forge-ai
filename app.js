
const $ = (id) => document.getElementById(id);

const promptEl = $('prompt');

promptEl.addEventListener('input', () => {
  $('count').textContent = `${promptEl.value.length} / 1500`;
});

async function checkStatus() {
  const status = $('engineStatus');

  try {
    status.textContent = 'CHECKING CONNECTION…';

    const response = await fetch('/api/status');
    if (!response.ok) throw new Error('Server unavailable');

    const data = await response.json();

    $('engineDot').classList.toggle('ready', data.ready);

    status.textContent = data.ready
      ? 'IMAGE ENGINE CONNECTED · AI HORDE'
      : 'IMAGE ENGINE NOT CONNECTED';

  } catch (error) {
    $('engineDot').classList.remove('ready');
    status.textContent = 'ENGINE STATUS UNAVAILABLE';
  }
}

$('generate').addEventListener('click', async () => {
  const prompt = promptEl.value.trim();

  if (!prompt) {
    $('error').textContent = 'Describe the game graphic you want to create.';
    $('error').classList.remove('hidden');
    promptEl.focus();
    return;
  }

  $('error').classList.add('hidden');
  $('empty').classList.add('hidden');
  $('result').classList.add('hidden');
  $('loading').classList.remove('hidden');

  $('generate').disabled = true;
  $('generate').textContent = 'FORGING…';

  $('resultInfo').textContent = 'GENERATING IMAGE';
  $('download').classList.add('disabled');

  try {
    const response = await fetch('/api/generate', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        prompt,
        category: $('category').value,
        style: $('style').value
      })
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.error || 'Generation failed.');
    }

    $('result').src = data.image;
    $('result').classList.remove('hidden');

    $('download').href = data.image;
    $('download').classList.remove('disabled');

    $('resultInfo').textContent =
      `GRAPHIC GENERATED · ${data.provider || 'AI HORDE'}`;

  } catch (error) {
    $('empty').classList.remove('hidden');
    $('error').textContent = error.message;
    $('error').classList.remove('hidden');
    $('resultInfo').textContent = 'GENERATION FAILED';

  } finally {
    $('loading').classList.add('hidden');
    $('generate').disabled = false;
    $('generate').innerHTML =
      '<span>✦</span> GENERATE GRAPHIC <span class="arrow">↗</span>';
  }
});

checkStatus();
