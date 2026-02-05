// ================= SCRIPTS GERAIS =================

document.addEventListener('DOMContentLoaded', () => {
    /* ================= MENU MOBILE ================= */
    const menuToggle = document.querySelector('.menu-toggle');
    const navLinks = document.querySelector('.nav-links');

    if (menuToggle && navLinks) {
        menuToggle.addEventListener('click', () => {
            navLinks.classList.toggle('active');
        });
    }

    /* Fecha o menu ao clicar em um link (mobile) */
    document.querySelectorAll('.nav-links a').forEach(link => {
        link.addEventListener('click', () => {
            navLinks.classList.remove('active');
        });
    });

    /* ================= SCROLL SUAVE ================= */
    document.querySelectorAll('a[href^="#"]').forEach(link => {
        link.addEventListener('click', e => {
            const target = document.querySelector(link.getAttribute('href'));

            if (target) {
                e.preventDefault();
                window.scrollTo({
                    top: target.offsetTop - 90,
                    behavior: 'smooth'
                });
            }
        });
    });

    /* ================= CARROSSEL DISCOGRAFIA ================= */
    const container = document.querySelector('.carousel-container');
    const items = document.querySelectorAll('.carousel-item');
    const nextBtn = document.querySelector('.carousel-btn.next');
    const prevBtn = document.querySelector('.carousel-btn.prev');

    let index = 0;

    function updateCarousel() {
        container.style.transform = `translateX(-${index * 100}%)`;
    }

    if (nextBtn && prevBtn && items.length > 0) {
        nextBtn.addEventListener('click', () => {
            index = (index + 1) % items.length;
            updateCarousel();
        });

        prevBtn.addEventListener('click', () => {
            index = (index - 1 + items.length) % items.length;
            updateCarousel();
        });
    }

    /* ================= ÁUDIO DE FUNDO ================= */
    const music = document.getElementById('background-music');
    const btn = document.getElementById('play-pause-btn');
    const volumeSlider = document.getElementById('volume-slider');

    let unlocked = false;

    if (music && volumeSlider) {
        music.volume = volumeSlider.value;

        volumeSlider.addEventListener('input', () => {
            music.volume = volumeSlider.value;
        });
    }

    if (btn && music) {
        btn.addEventListener('click', () => {
            if (!unlocked) {
                music.play().then(() => {
                    unlocked = true;
                    btn.innerHTML = '<i class="fas fa-pause"></i>';
                }).catch(() => {});
            } else {
                if (music.paused) {
                    music.play();
                    btn.innerHTML = '<i class="fas fa-pause"></i>';
                } else {
                    music.pause();
                    btn.innerHTML = '<i class="fas fa-play"></i>';
                }
            }
        });
    }

    /* Unlock automático para navegadores */
    document.body.addEventListener('click', () => {
        if (!unlocked && music) {
            music.play().then(() => {
                music.pause();
                unlocked = true;
            }).catch(() => {});
        }
    }, { once: true });
});
