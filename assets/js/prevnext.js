document.addEventListener('keydown', function(event) {
  if (event.ctrlKey || event.altKey || event.metaKey || event.shiftKey) return;

  var target = event.target;
  if (target && (
    target.tagName === 'INPUT' ||
    target.tagName === 'TEXTAREA' ||
    target.tagName === 'SELECT' ||
    target.isContentEditable
  )) {
    return;
  }

  if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;

  var prevnextDiv = document.getElementById('prevnext');
  if (!prevnextDiv) return;

  var links = prevnextDiv.querySelectorAll('a[href]');
  if (links.length === 0) return;

  event.preventDefault();
  if (event.key === 'ArrowLeft') {
    links[0].click();
  } else {
    links[links.length - 1].click();
  }
});
