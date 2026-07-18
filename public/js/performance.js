// =============================================================================
// Performance Management JavaScript
// =============================================================================

let performanceReviews = [];

document.addEventListener('DOMContentLoaded', () => {
  loadPerformanceReviews();
  setupEventListeners();
});

function setupEventListeners() {
  const form = document.getElementById('createReviewForm');
  if (form) {
    form.addEventListener('submit', handleCreateReview);
  }
}

// Load performance reviews
async function loadPerformanceReviews() {
  try {
    const result = await apiCall('/performance/reviews/EMP001'); // Demo: load for EMP001
    if (result.success) {
      performanceReviews = result.data;
      renderPerformanceReviews(performanceReviews);
    }
  } catch (error) {
    showError('Failed to load performance reviews: ' + error.message);
  }
}

// Render performance reviews table
function renderPerformanceReviews(reviews) {
  const tbody = document.getElementById('reviewsTableBody');
  
  if (reviews.length === 0) {
    tbody.innerHTML = '<tr><td colspan="7" class="text-center">No performance reviews found</td></tr>';
    return;
  }

  tbody.innerHTML = reviews.map(review => `
    <tr>
      <td>${review.REVIEW_ID}</td>
      <td>${review.EMP_ID}</td>
      <td>${review.REVIEW_PERIOD}</td>
      <td>${'★'.repeat(review.RATING)}${'☆'.repeat(5 - review.RATING)}</td>
      <td>${review.COMMENTS || '-'}</td>
      <td>${review.REVIEWED_BY}</td>
      <td>${review.REVIEW_DATE}</td>
    </tr>
  `).join('');
}

// Show create review modal
function showCreateReviewModal() {
  showModal('createReviewModal');
}

// Close create review modal
function closeCreateReviewModal() {
  hideModal('createReviewModal');
  document.getElementById('createReviewForm').reset();
}

// Handle create review form submission
async function handleCreateReview(e) {
  e.preventDefault();
  
  const formData = new FormData(e.target);
  const reviewData = {
    empId: formData.get('empId'),
    reviewPeriod: formData.get('reviewPeriod'),
    rating: parseInt(formData.get('rating')),
    comments: formData.get('comments'),
    reviewedBy: formData.get('reviewedBy'),
    reviewDate: formData.get('reviewDate')
  };

  try {
    const result = await apiCall('/performance/reviews', {
      method: 'POST',
      body: JSON.stringify(reviewData)
    });

    if (result.success) {
      showSuccess('Performance review created successfully!');
      closeCreateReviewModal();
      loadPerformanceReviews();
    }
  } catch (error) {
    showError('Failed to create review: ' + error.message);
  }
}