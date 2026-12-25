const portraitNotice = document.querySelector('.PortraitNotice');

if (portraitNotice && CSS.supports('-webkit-touch-callout', 'none')
  && window.matchMedia('(pointer: coarse)').matches) {
  void import(/* webpackChunkName: "portrait-notice" */ './portrait-notice')
    .then(({ bindPortraitNotice }) => bindPortraitNotice(portraitNotice));
}

void import(/* webpackChunkName: "landing-bootstrap" */ './bootstrap');
