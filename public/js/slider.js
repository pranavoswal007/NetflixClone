// slider.js
function setupSliders() {
    const rows = document.querySelectorAll('.row');

    rows.forEach(row => {
        const rowPosters = row.querySelector('.row-posters');
        
        // Create left arrow
        const leftArrow = document.createElement('div');
        leftArrow.className = 'slider-arrow left';
        leftArrow.innerHTML = '<i class="fas fa-chevron-left"></i>';
        
        // Create right arrow
        const rightArrow = document.createElement('div');
        rightArrow.className = 'slider-arrow right';
        rightArrow.innerHTML = '<i class="fas fa-chevron-right"></i>';

        // Append arrows
        row.querySelector('.row-posters-container').appendChild(leftArrow);
        row.querySelector('.row-posters-container').appendChild(rightArrow);

        leftArrow.addEventListener('click', () => {
            rowPosters.scrollLeft -= window.innerWidth - 80;
        });

        rightArrow.addEventListener('click', () => {
            rowPosters.scrollLeft += window.innerWidth - 80;
        });
    });
}
