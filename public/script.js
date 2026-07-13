document.addEventListener('DOMContentLoaded', () => {
    const downloadForm = document.getElementById('download-form');
    const videoUrlInput = document.getElementById('video-url');
    const clearBtn = document.getElementById('clear-btn');
    const submitBtn = document.getElementById('submit-btn');
    
    const loader = document.getElementById('loader');
    const loaderText = document.getElementById('loader-text');
    const errorMessage = document.getElementById('error-message');
    const errorText = document.getElementById('error-text');
    
    const resultSection = document.getElementById('result-section');
    const authorAvatar = document.getElementById('author-avatar');
    const authorName = document.getElementById('author-name');
    const videoTitle = document.getElementById('video-title');
    
    const videoResultWrapper = document.getElementById('video-result-wrapper');
    const videoPlayer = document.getElementById('video-player');
    const downloadVideoBtn = document.getElementById('download-video-btn');
    const downloadAudioBtn = document.getElementById('download-audio-btn');
    const copyLinkBtn = document.getElementById('copy-link-btn');
    const copyText = document.getElementById('copy-text');
    const videoQualitiesContainer = document.getElementById('video-qualities-container');
    const pasteBtn = document.getElementById('paste-btn');
    
    const imageResultWrapper = document.getElementById('image-result-wrapper');
    const imageCount = document.getElementById('image-count');
    const imageGrid = document.getElementById('image-grid');

    let currentVideoData = null;

    // Toggle paste / clear buttons based on input value
    function toggleInputButtons() {
        if (videoUrlInput.value.trim().length > 0) {
            clearBtn.style.display = 'flex';
            if (pasteBtn) pasteBtn.style.display = 'none';
        } else {
            clearBtn.style.display = 'none';
            if (pasteBtn) pasteBtn.style.display = 'flex';
        }
    }

    // Run once on init
    toggleInputButtons();

    videoUrlInput.addEventListener('input', toggleInputButtons);

    // Clear input action
    clearBtn.addEventListener('click', () => {
        videoUrlInput.value = '';
        toggleInputButtons();
        videoUrlInput.focus();
    });

    // Paste from clipboard action
    if (pasteBtn) {
        pasteBtn.addEventListener('click', async () => {
            try {
                const text = await navigator.clipboard.readText();
                if (text) {
                    videoUrlInput.value = text;
                    toggleInputButtons();
                    videoUrlInput.focus();
                }
            } catch (err) {
                console.error('Failed to read clipboard:', err);
                alert('Vui lòng cho phép trình duyệt truy cập bộ nhớ tạm (clipboard) để sử dụng tính năng dán nhanh, hoặc sử dụng phím tắt Ctrl+V.');
            }
        });
    }

    // Auto-paste from clipboard when window gains focus
    window.addEventListener('focus', async () => {
        if (videoUrlInput.value.trim() === '') {
            try {
                const text = await navigator.clipboard.readText();
                if (text && (text.includes('douyin.com') || text.includes('tiktok.com') || text.includes('snapcdn.app'))) {
                    videoUrlInput.value = text;
                    toggleInputButtons();
                }
            } catch (err) {
                console.log('Auto-paste blocked or no text in clipboard:', err);
            }
        }
    });

    // Reset UI state before a new search
    function resetUI() {
        errorMessage.classList.add('hidden');
        resultSection.classList.add('hidden');
        videoResultWrapper.classList.add('hidden');
        imageResultWrapper.classList.add('hidden');
        
        // Pause video player if it was playing
        videoPlayer.pause();
        videoPlayer.src = '';
        videoPlayer.load();
        
        imageGrid.innerHTML = '';
        if (videoQualitiesContainer) {
            videoQualitiesContainer.innerHTML = '';
            videoQualitiesContainer.classList.add('hidden');
        }
        downloadVideoBtn.classList.remove('hidden');
        
        currentVideoData = null;
        
        // Revert copy button text
        copyText.textContent = 'Sao chép Link';
    }

    // Form submission handler
    downloadForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        
        const urlValue = videoUrlInput.value.trim();
        if (!urlValue) return;

        resetUI();
        
        // Show loader
        loader.classList.remove('hidden');
        submitBtn.disabled = true;
        
        const progressMessages = [
            'Đang phân tích liên kết...',
            'Đang kết nối đến API Douyin...',
            'Đang giải mã liên kết không logo...',
            'Sắp hoàn tất, xin chờ một chút...'
        ];
        
        let msgIndex = 0;
        loaderText.textContent = progressMessages[msgIndex];
        const progressInterval = setInterval(() => {
            if (msgIndex < progressMessages.length - 1) {
                msgIndex++;
                loaderText.textContent = progressMessages[msgIndex];
            }
        }, 1500);

        try {
            const response = await fetch('/api/download', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({ url: urlValue })
            });

            const data = await response.json();
            clearInterval(progressInterval);
            loader.classList.add('hidden');
            submitBtn.disabled = false;

            if (data.success) {
                renderResult(data);
            } else {
                showError(data.error || 'Có lỗi xảy ra trong quá trình xử lý link.');
            }
        } catch (error) {
            clearInterval(progressInterval);
            loader.classList.add('hidden');
            submitBtn.disabled = false;
            console.error('Fetch error:', error);
            showError('Không thể kết nối đến máy chủ. Vui lòng thử lại sau.');
        }
    });

    // Display error message
    function showError(message) {
        errorText.textContent = message;
        errorMessage.classList.remove('hidden');
    }

    // Render results on the UI
    function renderResult(data) {
        currentVideoData = data;
        
        // Author Info
        if (data.author && data.author.avatar) {
            authorAvatar.src = data.author.avatar;
            authorAvatar.classList.remove('hidden');
        } else {
            authorAvatar.classList.add('hidden');
        }
        authorName.textContent = (data.author && data.author.name) ? data.author.name : 'Douyin Creator';
        
        // Title
        videoTitle.textContent = data.title || 'Video Douyin';

        if (data.type === 'video' && data.videoUrl) {
            // Setup Video Elements
            videoPlayer.src = data.videoUrl;
            videoPlayer.load();
            
            // Render qualities if available
            videoQualitiesContainer.innerHTML = '';
            if (data.qualities && data.qualities.length > 0) {
                downloadVideoBtn.classList.add('hidden');
                videoQualitiesContainer.classList.remove('hidden');
                
                data.qualities.forEach((q, idx) => {
                    const btn = document.createElement('a');
                    btn.className = idx === 0 ? 'btn-primary flex-center' : 'btn-secondary flex-center';
                    btn.href = q.url;
                    btn.download = `douyin_video_${idx + 1}.mp4`;
                    btn.innerHTML = `
                        <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path><polyline points="7 10 12 15 17 10"></polyline><line x1="12" y1="15" x2="12" y2="3"></line></svg>
                        Tải Video (${q.name})
                    `;
                    btn.onclick = (e) => {
                        e.preventDefault();
                        downloadFileWithProgress(q.url, `douyin_video_${idx + 1}.mp4`, btn);
                    };
                    videoQualitiesContainer.appendChild(btn);
                });
            } else {
                downloadVideoBtn.classList.remove('hidden');
                downloadVideoBtn.href = data.videoUrl;
                downloadVideoBtn.onclick = (e) => {
                    e.preventDefault();
                    downloadFileWithProgress(data.videoUrl, 'douyin_video.mp4', downloadVideoBtn);
                };
                videoQualitiesContainer.classList.add('hidden');
            }
            
            if (data.musicUrl) {
                downloadAudioBtn.href = data.musicUrl;
                downloadAudioBtn.style.display = 'inline-flex';
                downloadAudioBtn.onclick = (e) => {
                    e.preventDefault();
                    downloadFileWithProgress(data.musicUrl, 'douyin_audio.mp3', downloadAudioBtn);
                };
            } else {
                downloadAudioBtn.style.display = 'none';
            }
            
            videoResultWrapper.classList.remove('hidden');
        } else if (data.type === 'image' && data.images && data.images.length > 0) {
            // Setup Slideshow Elements
            imageCount.textContent = data.images.length;
            
            data.images.forEach((imgUrl, index) => {
                const card = document.createElement('div');
                card.className = 'image-card';
                
                const img = document.createElement('img');
                img.className = 'grid-image';
                img.src = imgUrl;
                img.alt = `Ảnh ${index + 1}`;
                img.loading = 'lazy';
                
                const dlBtn = document.createElement('a');
                dlBtn.className = 'btn-download-single';
                dlBtn.href = imgUrl;
                dlBtn.download = `douyin_image_${index + 1}.jpg`;
                dlBtn.innerHTML = `
                    <svg xmlns="http://www.w3.org/2000/svg" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path><polyline points="7 10 12 15 17 10"></polyline><line x1="12" y1="15" x2="12" y2="3"></line></svg>
                    Tải Ảnh ${index + 1}
                `;
                dlBtn.onclick = (e) => {
                    e.preventDefault();
                    downloadFileWithProgress(imgUrl, `douyin_image_${index + 1}.jpg`, dlBtn);
                };
                
                card.appendChild(img);
                card.appendChild(dlBtn);
                imageGrid.appendChild(card);
            });
            
            imageResultWrapper.classList.remove('hidden');
        } else {
            showError('Không tìm thấy tệp phương tiện phù hợp để tải về.');
            return;
        }

        resultSection.classList.remove('hidden');
        
        // Scroll to results smoothly
        resultSection.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }

    // Copy link helper
    copyLinkBtn.addEventListener('click', async () => {
        if (!currentVideoData) return;
        
        // We will copy the direct video URL from Douyin (or the proxy URL)
        const urlToCopy = currentVideoData.originalVideoUrl || currentVideoData.videoUrl;
        if (!urlToCopy) return;

        try {
            await navigator.clipboard.writeText(urlToCopy);
            copyText.textContent = 'Đã sao chép!';
            setTimeout(() => {
                copyText.textContent = 'Sao chép Link';
            }, 2000);
        } catch (err) {
            console.error('Failed to copy text:', err);
            // Fallback
            const textArea = document.createElement('textarea');
            textArea.value = urlToCopy;
            document.body.appendChild(textArea);
            textArea.select();
            try {
                document.execCommand('copy');
                copyText.textContent = 'Đã sao chép!';
                setTimeout(() => {
                    copyText.textContent = 'Sao chép Link';
                }, 2000);
            } catch (fallbackErr) {
                console.error('Fallback copy failed:', fallbackErr);
            }
            document.body.removeChild(textArea);
        }
    });

    // Helper to download files with progress percentage display on the button itself
    async function downloadFileWithProgress(url, filename, buttonElement) {
        const originalText = buttonElement.innerHTML;
        buttonElement.disabled = true;
        buttonElement.style.pointerEvents = 'none';

        try {
            buttonElement.innerHTML = `
                <svg class="spinner-inline" xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" style="animation: spin 0.8s linear infinite; margin-right: 8px; display: inline-block; vertical-align: middle;"><line x1="12" y1="5" x2="12" y2="19"></line><line x1="5" y1="12" x2="19" y2="12"></line></svg>
                Đang kết nối...
            `;

            const response = await fetch(url);
            if (!response.ok) throw new Error('Không thể kết nối tải tệp');

            const contentLength = response.headers.get('content-length');
            
            if (!contentLength) {
                buttonElement.innerHTML = 'Đang tải...';
                const blob = await response.blob();
                triggerBlobDownload(blob, filename);
                buttonElement.innerHTML = originalText;
                buttonElement.disabled = false;
                buttonElement.style.pointerEvents = 'auto';
                return;
            }

            const total = parseInt(contentLength, 10);
            let loaded = 0;

            const reader = response.body.getReader();
            const chunks = [];

            while (true) {
                const { done, value } = await reader.read();
                if (done) break;

                chunks.push(value);
                loaded += value.length;
                
                const percent = Math.round((loaded / total) * 100);
                buttonElement.innerHTML = `
                    <svg class="spinner-inline" xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" style="animation: spin 0.8s linear infinite; margin-right: 8px; display: inline-block; vertical-align: middle;"><line x1="12" y1="5" x2="12" y2="19"></line><line x1="5" y1="12" x2="19" y2="12"></line></svg>
                    Tải: ${percent}%
                `;
            }

            const allChunks = new Uint8Array(loaded);
            let position = 0;
            for (const chunk of chunks) {
                allChunks.set(chunk, position);
                position += chunk.length;
            }

            const blob = new Blob([allChunks], { type: response.headers.get('content-type') || 'video/mp4' });
            triggerBlobDownload(blob, filename);

            buttonElement.innerHTML = 'Hoàn thành!';
            setTimeout(() => {
                buttonElement.innerHTML = originalText;
                buttonElement.disabled = false;
                buttonElement.style.pointerEvents = 'auto';
            }, 2000);

        } catch (error) {
            console.error('Download error:', error);
            alert('Lỗi tải file: ' + error.message);
            buttonElement.innerHTML = originalText;
            buttonElement.disabled = false;
            buttonElement.style.pointerEvents = 'auto';
        }
    }

    function triggerBlobDownload(blob, filename) {
        const blobUrl = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = blobUrl;
        link.download = filename;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        URL.revokeObjectURL(blobUrl);
    }
});
