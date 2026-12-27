/* The orange dot in the side list follows the section being read. */
{
const links = [...document.querySelectorAll('.toc a')], list = document.querySelector('.toc ol');
const heads = links.map(a => document.getElementById(a.hash.slice(1)));
const mark = document.createElement('i'); mark.setAttribute('aria-hidden', 'true'); list.append(mark);
const sync = () => {
  let n = 0; heads.forEach((h, k) => { if (h && h.getBoundingClientRect().top < innerHeight * .35) n = k; });
  if (scrollY + innerHeight > document.documentElement.scrollHeight - 200) n = links.length - 1;
  links.forEach((a, k) => k === n ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current'));
  mark.style.transform = `translateY(${links[n].parentElement.offsetTop}px)`;
};
addEventListener('scroll', sync, { passive: true }); addEventListener('resize', sync); sync();
}
