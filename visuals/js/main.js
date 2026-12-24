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
        if ($('.portfolio__gallery').length > 0) {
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
    $('.work__gallery').masonry({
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
    $('.hero__slider').owlCarousel({
        loop: false,
        rewind: true,          // no cloned slides: lighter, and the 01/02/03 buttons always open the right slide
        autoplayHoverPause: false,
        dots: true,
        mouseDrag: false,
        animateOut: 'fadeOut',
        animateIn: 'fadeIn',
        items: 1,
        margin: 0,
        smartSpeed: 1200,
        autoHeight: false,
        autoplay: true,
    });

    // when someone taps 01/02/03 (or swipes), restart the autoplay clock so the slide they chose
    // stays on screen for the full time instead of jumping away a second later
    $('.hero__slider').on('click touchend', '.owl-dot', function () {
        $('.hero__slider').trigger('stop.owl.autoplay').trigger('play.owl.autoplay', [6000]);
    }).on('dragged.owl.carousel', function () {
        $('.hero__slider').trigger('stop.owl.autoplay').trigger('play.owl.autoplay', [6000]);
    });

    // Owl ends its fade when an 'animationend' reaches the slide. The live art inside the slides runs its
    // own small animations (hearts, cuts...), and their end events used to bubble up and confuse Owl,
    // leaving a slide stuck invisible. Keep those events inside the art.
    document.querySelectorAll('.hero__slider .hl').forEach(function (hl) {
        ['animationend', 'webkitAnimationEnd', 'transitionend'].forEach(function (ev) {
            hl.addEventListener(ev, function (e) { e.stopPropagation(); });
        });
    });
    // safety net: if a fade still gets stuck, tidy the slides up shortly after each change
    $('.hero__slider').on('changed.owl.carousel', function () {
        var root = this;
        setTimeout(function () {
            $(root).find('.owl-item').each(function () {
                var it = $(this);
                if (it.hasClass('active')) it.removeClass('owl-animated-out fadeOut').css('opacity', '');
                else it.removeClass('animated owl-animated-in owl-animated-out fadeIn fadeOut').css('left', '');
            });
        }, 1600);
    });

    var dot = $('.hero__slider .owl-dot');
    dot.each(function () {
        var index = $(this).index() + 1;
        if (index < 10) {
            $(this).html('0').append(index);
        } else {
            $(this).html(index);
        }
    });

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