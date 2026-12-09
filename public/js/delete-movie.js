const btn = document.getElementById('delete-movie-btn');

if (btn) {
  btn.addEventListener('click', async () => {
    const confirmed = window.confirm('Are you sure?');
    if (!confirmed) return;

    const id = btn.getAttribute('data-id');
    const res = await fetch(`/movies/${id}/delete`, {
      method: 'DELETE'
    });

    if (res.ok) {
      window.location.href = '/movies';
    }
  });
}
