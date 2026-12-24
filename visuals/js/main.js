/*  ---------------------------------------------------
    Template Name: Dreams
    Description: Dreams wedding template
    Author: Colorib
    Author URI: https://colorlib.com/
    Version: 1.0
    Created: Colorib
---------------------------------------------------------  */

'use strict';

(function ($) {

    /*------------------
        Preloader
    --------------------*/
    /* Hide the loading screen as soon as the page is usable,
       never wait for every image/font on slow connections */
    var hidePreloader = function () {
        if (hidePreloader.done) return; hidePreloader.done = true;
        $(".loader").fadeOut();
        $("#preloder").delay(100).fadeOut("slow");
    };
    $(hidePreloader.bind(null));
    setTimeout(hidePreloader, 2500);

    $(window).on('load', function () {
        hidePreloader();

        /*------------------
            Portfolio filter
        --------------------*/
        $('.portfolio__filter li').on('click', function () {
            $('.portfolio__filter li').removeClass('active');
            $(this).addClass('active');
        });
        if ($('.portfolio__gallery').length > 0 && window.mixitup) {
            var containerEl = document.querySelector('.portfolio__gallery');
            var mixer = mixitup(containerEl);
        }
    });

    /*------------------
        Background Set
    --------------------*/
    $('.set-bg').each(function () {
        var bg = $(this).data('setbg');
        $(this).css('background-image', 'url(' + bg + ')');
    });

    //Masonary
    if ($.fn.masonry) $('.work__gallery').masonry({
        itemSelector: '.work__item',
        columnWidth: '.grid-sizer',
        gutter: 10
    });

    /*------------------
		Navigation
	--------------------*/
    $(".mobile-menu").slicknav({
        prependTo: '#mobile-menu-wrap',
        allowParentLinks: true,
        label: '',
        duration: 0,
        closeOnClick: true,
        beforeOpen: function () { document.documentElement.classList.add('menu-open'); if (window.__lenis) window.__lenis.stop(); },
        afterClose: function () { document.documentElement.classList.remove('menu-open'); if (window.__lenis) window.__lenis.start(); }
    });
    // social icons + contact line inside the full-screen menu
    $('.slicknav_nav').append($('<div class="slicknav_extra"></div>').append($('.header__nav__social').first().clone().removeClass('header__nav__social').addClass('slicknav_social')).append('<a class="slicknav_mail" href="mailto:ahmedadla98@gmail.com">ahmedadla98@gmail.com</a>'));
    $(document).on('keydown', function (e) { if (e.key === 'Escape' && $('html').hasClass('menu-open')) $('.mobile-menu').slicknav('close'); });

    /*------------------
		Hero Slider
	--------------------*/
    // Our own small crossfade slider for the hero. Owl's fade got confused by fast swipes and taps
    // (a slide could stay invisible); this one just switches an 'active' class, so it can't get stuck.
    (function () {
        var root = document.querySelector('.hero__slider'); if (!root) return;
        var slides = [].slice.call(root.children), n = slides.length; if (!n) return;
        var outer = document.createElement('div'), stage = document.createElement('div'), dots = document.createElement('div');
        outer.className = 'owl-stage-outer'; stage.className = 'owl-stage'; dots.className = 'owl-dots';
        var items = slides.map(function (sl, k) {
            var it = document.createElement('div'); it.className = 'owl-item'; it.appendChild(sl); stage.appendChild(it);
            var d = document.createElement('button'); d.type = 'button'; d.className = 'owl-dot';
            d.textContent = (k < 9 ? '0' : '') + (k + 1); d.setAttribute('aria-label', (document.documentElement.lang === 'tr' ? 'Slayt ' : 'Slide ') + (k + 1));
            d.addEventListener('click', function () { go(k, true); }); dots.appendChild(d);
            return it;
        });
        outer.appendChild(stage); root.appendChild(outer); root.appendChild(dots);
        root.classList.add('owl-loaded', 'hs');
        var cur = -1, timer = null, WAIT = 6000, leaveT = {};
        function go(k, user) {
            k = (k + n) % n; if (k === cur) { if (user) restart(); return; }
            var old = items[cur];
            if (old) {
                old.classList.remove('active'); old.classList.add('animated');   // keep its art drawn while it fades out
                clearTimeout(leaveT[cur]); var c0 = cur;
                leaveT[c0] = setTimeout(function () { items[c0].classList.remove('animated'); }, 850);
            }
            clearTimeout(leaveT[k]); items[k].classList.remove('animated'); items[k].classList.add('active');
            [].forEach.call(dots.children, function (d, j) { d.classList.toggle('active', j === k); });
            cur = k; restart();
            if (window.jQuery) jQuery(root).trigger('changed.owl.carousel');
        }
        function restart() { clearTimeout(timer); timer = setTimeout(function () { if (!document.hidden) go(cur + 1); else restart(); }, WAIT); }
        // swipe left / right on touch screens
        var sx = 0, sy = 0, on = false;
        stage.addEventListener('touchstart', function (e) { var t = e.touches[0]; sx = t.clientX; sy = t.clientY; on = true; }, { passive: true });
        stage.addEventListener('touchend', function (e) {
            if (!on) return; on = false;
            var t = e.changedTouches[0], dx = t.clientX - sx, dy = t.clientY - sy;
            if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(dy) * 1.3) go(cur + (dx < 0 ? 1 : -1), true);
        }, { passive: true });
        stage.addEventListener('touchcancel', function () { on = false; }, { passive: true });
        go(0);
    })();

    /*------------------
        Testimonial Slider
    --------------------*/
    $(".testimonial__slider").owlCarousel({
        loop: true,
        margin: 0,
        items: 3,
        dots: true,
        dotsEach: 2,
        smartSpeed: 1200,
        autoHeight: false,
        autoplay: true,
        responsive: {
            992: {
                items: 3
            },
            768: {
                items: 2
            },
            320: {
                items: 1
            }
        }
    });

    /*------------------
        Latest Slider
    --------------------*/
    $(".latest__slider").owlCarousel({
        loop: true,
        margin: 0,
        items: 3,
        dots: true,
        dotsEach: 2,
        smartSpeed: 1200,
        autoHeight: false,
        autoplay: true,
        responsive: {
            992: {
                items: 3
            },
            768: {
                items: 2
            },
            320: {
                items: 1
            }
        }
    });

    /*------------------
        Logo Slider
    --------------------*/
    $(".logo__carousel").owlCarousel({
        loop: true,
        margin: 100,
        items: 6,
        dots: false,
        smartSpeed: 1200,
        autoHeight: false,
        autoplay: true,
        responsive: {
            992: {
                items: 5
            },
            768: {
                items: 4
            },
            480: {
                items: 3
            },
            320: {
                items: 2
            }
        }
    });

    /*------------------
        Video Popup
    --------------------*/
    $('.video-popup').magnificPopup({
        type: 'iframe'
    });

    /*------------------
        Counter
    --------------------*/
    $('.counter_num').each(function () {
        $(this).prop('Counter', 0).animate({
            Counter: $(this).text()
        }, {
            duration: 4000,
            easing: 'swing',
            step: function (now) {
                $(this).text(Math.ceil(now));
            }
        });
    });

})(jQuery);