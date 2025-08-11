document.addEventListener('DOMContentLoaded', () => {
    // Elements
    const heroPage = document.getElementById('hero-page');
    const mainAppPage = document.getElementById('main-app-page');
    const gotoAppButton = document.getElementById('goto-app-button');
    const navButtons = document.querySelectorAll('.app-nav__button');
    const uploadView = document.getElementById('upload-view');
    const imagesView = document.getElementById('images-view');
    const dropZone = document.getElementById('upload-drop-zone');
    const fileInput = document.getElementById('file-input');
    const browseBtn = document.getElementById('browse-btn');
    const uploadError = document.getElementById('upload-error');
    const urlInput = document.getElementById('url-input');
    const copyBtn = document.getElementById('copy-btn');
    const imageList = document.getElementById('image-list');
    const imageItemTemplate = document.getElementById('image-item-template');
    const progressWrap = document.getElementById('upload-progress');
    const progressBar = document.getElementById('upload-progress-bar');
    const searchInput = document.getElementById('search-input');
    const sortSelect = document.getElementById('sort-select');

    // Lightbox
    const lightbox = document.getElementById('lightbox');
    const lightboxImg = document.getElementById('lightbox-image');
    const lightboxCaption = document.getElementById('lightbox-caption');
    const lightboxClose = document.getElementById('lightbox-close');

    // Hero images (your curated set)
    const heroImages = [
        'assets/images/hero_crocodile.png',
        'assets/images/hero_flamingo.png',
        'assets/images/hero_owl.png',
        'assets/images/hero_fox_mulder.png',
        'assets/images/hero_peacock.png',
        'assets/images/hero_horse.png',
        'assets/images/hero_eagle.png',
        'assets/images/hero_wolf.png',
        'assets/images/hero_panther.png',
    ];

    // ===== State (persisted) =====
    let uploadedImages = loadImages();

    // ===== Hero slideshow =====
    let heroIndex = Math.floor(Math.random() * heroImages.length);
    function setHero(idx){
        heroPage.style.backgroundImage = `url(${heroImages[idx]})`;
    }
    setHero(heroIndex);
    setInterval(() => {
        heroIndex = (heroIndex + 1) % heroImages.length;
        // simple crossfade using opacity class toggle
        heroPage.classList.add('fade');
        setTimeout(() => {
            setHero(heroIndex);
            heroPage.classList.remove('fade');
        }, 250);
    }, 7000);

    // ===== Navigation =====
    gotoAppButton.addEventListener('click', () => {
        heroPage.classList.add('hidden');
        mainAppPage.classList.remove('hidden');
    });

    navButtons.forEach(button => {
        button.addEventListener('click', () => {
            const view = button.dataset.view;
            navButtons.forEach(btn => btn.classList.remove('active'));
            button.classList.add('active');
            if (view === 'upload') {
                uploadView.classList.remove('hidden');
                imagesView.classList.add('hidden');
            } else {
                uploadView.classList.add('hidden');
                imagesView.classList.remove('hidden');
                renderImages(); // always up-to-date
            }
        });
    });

    // ===== Upload logic =====
    const ACCEPTED = ['image/png','image/jpeg','image/webp','image/gif'];
    const MAX_SIZE = 10 * 1024 * 1024; // 10MB, tweak as needed

    function simulateUpload(file, onProgress){
        // Simulate progressive upload for a nicer UX
        return new Promise((resolve, reject) => {
            let pct = 0;
            const speed = 18 + Math.random()*14; // arbitrary speed
            const tick = setInterval(() => {
                pct = Math.min(100, pct + speed);
                onProgress(pct);
                if (pct >= 100){
                    clearInterval(tick);
                    // 90% success rate
                    if (Math.random() < 0.9) resolve();
                    else reject(new Error('Upload failed'));
                }
            }, 200);
        });
    }

    async function handleFileUpload(file){
        // Reset UI
        urlInput.value = '';
        uploadError.classList.add('hidden');
        progressWrap.classList.remove('hidden');
        progressBar.style.width = '0%';

        // Validate
        if (!ACCEPTED.includes(file.type)){
            showError('Unsupported format. Use PNG, JPG, GIF or WEBP.');
            return;
        }
        if (file.size > MAX_SIZE){
            showError('File too large. Max 10MB.');
            return;
        }

        try{
            await simulateUpload(file, pct => {
                progressBar.style.width = `${pct}%`;
            });

            // Create a stable id and a fake CDN url
            const id = Date.now();
            const slug = file.name.replace(/\s+/g,'-').toLowerCase();
            const fakeUrl = `https://sharefile.xyz/${id}-${slug}`;

            const imageMeta = { id, name: file.name, url: fakeUrl, createdAt: id };
            uploadedImages.unshift(imageMeta); // newest first by default
            saveImages(uploadedImages);

            urlInput.value = fakeUrl;
            renderImages();
        } catch(err){
            showError('Upload failed. Please try again.');
        } finally{
            setTimeout(() => {
                progressWrap.classList.add('hidden');
                progressBar.style.width = '0%';
            }, 400);
        }
    }

    function showError(msg){
        progressWrap.classList.add('hidden');
        progressBar.style.width = '0%';
        uploadError.textContent = msg;
        uploadError.classList.remove('hidden');
    }

    browseBtn.addEventListener('click', () => fileInput.click());
    dropZone.addEventListener('click', () => fileInput.click());
    fileInput.addEventListener('change', () => {
        if (fileInput.files.length > 0) handleFileUpload(fileInput.files[0]);
    });
    dropZone.addEventListener('dragover', (e) => {
        e.preventDefault();
        dropZone.classList.add('dragover');
    });
    dropZone.addEventListener('dragleave', () => dropZone.classList.remove('dragover'));
    dropZone.addEventListener('drop', (e) => {
        e.preventDefault();
        dropZone.classList.remove('dragover');
        if (e.dataTransfer.files.length > 0) handleFileUpload(e.dataTransfer.files[0]);
    });

    copyBtn.addEventListener('click', () => {
        if (!urlInput.value) return;
        navigator.clipboard.writeText(urlInput.value).then(() => {
            copyBtn.textContent = 'COPIED!';
            setTimeout(() => (copyBtn.textContent = 'COPY'), 1500);
        });
    });

    function renderImages(images) {
        const imageList = document.getElementById('image-list');
        imageList.innerHTML = '';

        images.forEach(image => {
            const li = document.createElement('li');
            li.classList.add('image-item');

            // Image thumbnail
            const imgThumb = document.createElement('img');
            imgThumb.src = image.url; // adjust if your backend uses another property
            imgThumb.alt = image.name || 'Uploaded image';

            // File name section
            const nameDiv = document.createElement('div');
            nameDiv.classList.add('image-item__name');

            const fileIcon = document.createElement('i');
            fileIcon.classList.add('fas', 'fa-file-image');

            const fileNameSpan = document.createElement('span');
            fileNameSpan.textContent = image.name || 'Unnamed file';

            nameDiv.appendChild(fileIcon);
            nameDiv.appendChild(fileNameSpan);

            // URL section
            const urlDiv = document.createElement('div');
            urlDiv.classList.add('image-item__url');

            const link = document.createElement('a');
            link.href = image.url;
            link.target = '_blank';
            link.textContent = image.url;

            urlDiv.appendChild(link);

            // Delete button section
            const deleteDiv = document.createElement('div');
            deleteDiv.classList.add('image-item__delete');

            const deleteBtn = document.createElement('button');
            deleteBtn.classList.add('delete-btn');

            const trashIcon = document.createElement('i');
            trashIcon.classList.add('fas', 'fa-trash-alt');

            deleteBtn.appendChild(trashIcon);
            deleteDiv.appendChild(deleteBtn);

            // Assemble <li>
            li.appendChild(imgThumb);  // show the thumbnail at top
            li.appendChild(nameDiv);
            li.appendChild(urlDiv);
            li.appendChild(deleteDiv);

            imageList.appendChild(li);
        });
    }


    // ===== Search / Sort =====
    searchInput?.addEventListener('input', debounce(renderImages, 150));
    sortSelect?.addEventListener('change', renderImages);

    function debounce(fn, ms){
        let t;return (...args)=>{clearTimeout(t);t=setTimeout(()=>fn(...args), ms)};
    }

    // ===== Lightbox =====
    function openLightbox(src, caption){
        lightboxImg.src = src;
        lightboxCaption.textContent = caption || '';
        lightbox.classList.remove('hidden');
        lightbox.setAttribute('aria-hidden','false');
    }
    function closeLightbox(){
        lightbox.classList.add('hidden');
        lightbox.setAttribute('aria-hidden','true');
        lightboxImg.src = '';
    }
    lightboxClose.addEventListener('click', closeLightbox);
    lightbox.addEventListener('click', (e)=>{ if(e.target === lightbox) closeLightbox(); });
    window.addEventListener('keydown', (e)=>{ if(e.key === 'Escape' && !lightbox.classList.contains('hidden')) closeLightbox(); });

    // ===== Persistence =====
    function loadImages(){
        try{
            const raw = localStorage.getItem('vz_posters');
            return raw ? JSON.parse(raw) : [];
        }catch{ return [] }
    }
    function saveImages(data){
        try{ localStorage.setItem('vz_posters', JSON.stringify(data)); }catch{}
    }

    // Initial render if user goes straight to gallery
    renderImages();
});