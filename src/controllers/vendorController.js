// vendorController.js - Minimal endpoints for vendor onboarding and uploads

// In-memory store fallback (replace with DB later)
let VENDOR_REQUESTS = [];

// PUBLIC: submit vendor request
const submitVendorRequest = async (req, res, next) => {
  try {
    const id = `${Date.now()}`;
    const request = { id, status: 'pending', ...req.body };
    VENDOR_REQUESTS.push(request);
    res.status(201).json({ success: true, data: request });
  } catch (err) {
    next(err);
  }
};

// ADMIN: list vendor requests
const listVendorRequests = async (req, res, next) => {
  try {
    res.status(200).json({ success: true, data: VENDOR_REQUESTS });
  } catch (err) {
    next(err);
  }
};

// ADMIN: approve request
const approveVendorRequest = async (req, res, next) => {
  try {
    const { id } = req.params;
    VENDOR_REQUESTS = VENDOR_REQUESTS.map(r => r.id === id ? { ...r, status: 'approved' } : r);
    res.status(200).json({ success: true, message: 'Vendor request approved' });
  } catch (err) {
    next(err);
  }
};

// ADMIN: reject request
const rejectVendorRequest = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { reason } = req.body || {};
    VENDOR_REQUESTS = VENDOR_REQUESTS.map(r => r.id === id ? { ...r, status: 'rejected', reason } : r);
    res.status(200).json({ success: true, message: 'Vendor request rejected' });
  } catch (err) {
    next(err);
  }
};

// PUBLIC: upload image placeholder
const uploadImage = async (req, res, next) => {
  try {
    // For now, just echo back a placeholder URL; integrate real storage later
    const url = 'https://picsum.photos/seed/' + Date.now() + '/400/300';
    res.status(200).json({ success: true, url });
  } catch (err) {
    next(err);
  }
};

module.exports = {
  submitVendorRequest,
  listVendorRequests,
  approveVendorRequest,
  rejectVendorRequest,
  uploadImage,
};


