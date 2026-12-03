const form = document.querySelector('#composer');
const promptInput = document.querySelector('#prompt');
const ratioInput = document.querySelector('#ratio');
const submit = form.querySelector('[type="submit"]');
const result = document.querySelector('#result');
const download = document.querySelector('#download');
const status = document.querySelector('#status');
const empty = document.querySelector('#empty');
const examples = {
  sea: { title: '海边日落', prompt: '暖色夕阳落在海面上，层叠的蓝色海岸与细碎的金色倒影。' },
  dunes: { title: '沙丘晨光', prompt: '晨光掠过赤陶色沙丘，风吹出的细纹在阴影和光线间延伸。' },
};
const sizes = { '4:3': [1024, 768], '1:1': [768, 768], '3:4': [576, 768] };
const artRoot = new URL('../assets/', location.href);

form.querySelectorAll('[data-example]').forEach((button) => {
  button.addEventListener('click', () => {
    promptInput.setCustomValidity('');
    promptInput.value = examples[button.dataset.example].prompt;
    promptInput.focus();
  });
});
promptInput.addEventListener('input', () => promptInput.setCustomValidity(''));

form.addEventListener('submit', async (event) => {
  event.preventDefault();
  if (!promptInput.value.trim()) {
    promptInput.setCustomValidity('请输入提示词。');
    promptInput.reportValidity();
    return;
  }
  if (submit.disabled) return;

  const key = /沙丘|沙漠|dune|desert/i.test(promptInput.value) ? 'dunes' : 'sea';
  const [width, height] = sizes[ratioInput.value];
  submit.disabled = true;
  status.textContent = '正在加载预置图片…';
  try {
    const image = new Image();
    image.src = new URL(`${key}.webp`, artRoot).href;
    await image.decode();
    const x = Math.floor((image.naturalWidth - width) / 2);
    result.width = width;
    result.height = height;
    result.getContext('2d').drawImage(image, x, 0, width, height, 0, 0, width, height);
    result.setAttribute('aria-label', `预置图片：${examples[key].title}`);
    download.href = result.toDataURL('image/png');
    download.download = `ai-hub-${key}-${width}x${height}.png`;
    empty.hidden = true;
    result.hidden = false;
    download.hidden = false;
    status.textContent = `预置图片 · ${examples[key].title} · ${width} × ${height}`;
  } catch {
    status.textContent = '图片加载失败，请重试。';
  } finally {
    submit.disabled = false;
  }
});
