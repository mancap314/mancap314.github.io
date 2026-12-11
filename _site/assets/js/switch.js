/* Toggle categories menu on mobile screens */
function switchMenu(btn) {
  btn.classList.toggle("change");
  var cats = document.querySelector(".category-menu .categories");
  if (cats) {
    cats.classList.toggle("open");
  }
}
