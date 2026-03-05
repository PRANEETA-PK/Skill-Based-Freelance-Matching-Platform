// frontend/src/components/PaymentModal.js
import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  X, 
  CreditCard, 
  Upload, 
  CheckCircle, 
  AlertCircle,
  Copy,
  ExternalLink,
  Camera
} from 'lucide-react';
import axios from 'axios';

const PaymentModal = ({ 
  isOpen, 
  onClose, 
  project, 
  freelancer, 
  amount, 
  onPaymentSuccess 
}) => {
  const [paymentStep, setPaymentStep] = useState('details'); // details, payment, proof, success
  const [paymentMethod, setPaymentMethod] = useState('upi');
  const [proofFile, setProofFile] = useState(null);
  const [proofPreview, setProofPreview] = useState(null);
  const [transactionId, setTransactionId] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  // UPI ID for payments (you can change this to your actual UPI ID)
  const UPI_ID = 'freelancehub@paytm'; // Replace with your UPI ID
  const UPI_NAME = 'FreelanceHub';

  const handleFileUpload = (e) => {
    const file = e.target.files[0];
    if (!file) return;

    // Check file type
    if (!file.type.startsWith('image/')) {
      setError('Please upload an image file only');
      return;
    }

    // Check file size (max 5MB)
    if (file.size > 5 * 1024 * 1024) {
      setError('File size should be less than 5MB');
      return;
    }

    setProofFile(file);
    setError('');

    // Create preview
    const reader = new FileReader();
    reader.onloadend = () => {
      setProofPreview(reader.result);
    };
    reader.readAsDataURL(file);
  };

  const generateUPILink = () => {
    const upiUrl = `upi://pay?pa=${UPI_ID}&pn=${UPI_NAME}&am=${amount}&cu=INR&tn=Payment for ${project?.title}`;
    return upiUrl;
  };

  const copyUPIDetails = () => {
    const text = `UPI ID: ${UPI_ID}\nAmount: ₹${amount}\nNote: Payment for ${project?.title}`;
    navigator.clipboard.writeText(text);
    alert('UPI details copied to clipboard!');
  };

  const handlePaymentSubmit = async () => {
    if (!transactionId.trim()) {
      setError('Please enter transaction ID');
      return;
    }

    if (!proofFile) {
      setError('Please upload payment proof');
      return;
    }

    setLoading(true);
    setError('');

    try {
      // Create FormData for file upload
      const formData = new FormData();
      formData.append('projectId', project._id);
      formData.append('freelancerId', freelancer._id);
      formData.append('amount', amount);
      formData.append('transactionId', transactionId);
      formData.append('paymentProof', proofFile);
      formData.append('paymentMethod', paymentMethod);

      const response = await axios.post('/payments/submit-proof', formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });

      setPaymentStep('success');
      setTimeout(() => {
        onPaymentSuccess && onPaymentSuccess(response.data);
        onClose();
      }, 3000);

    } catch (error) {
      console.error('Payment submission error:', error);
      setError(error.response?.data?.message || 'Failed to submit payment');
    } finally {
      setLoading(false);
    }
  };

  const resetModal = () => {
    setPaymentStep('details');
    setPaymentMethod('upi');
    setProofFile(null);
    setProofPreview(null);
    setTransactionId('');
    setError('');
  };

  const handleClose = () => {
    resetModal();
    onClose();
  };

  if (!isOpen) return null;

  return (
    <div className="payment-modal-overlay">
      <motion.div
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.9 }}
        className="payment-modal"
      >
        <div className="payment-modal-header">
          <h3>
            {paymentStep === 'details' && 'Payment Details'}
            {paymentStep === 'payment' && 'Make Payment'}
            {paymentStep === 'proof' && 'Upload Payment Proof'}
            {paymentStep === 'success' && 'Payment Submitted!'}
          </h3>
          <button onClick={handleClose} className="close-btn">
            <X size={24} />
          </button>
        </div>

        <div className="payment-modal-content">
          {error && (
            <div className="error-message">
              <AlertCircle size={20} />
              {error}
            </div>
          )}

          {/* Step 1: Payment Details */}
          {paymentStep === 'details' && (
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              className="payment-step"
            >
              <div className="payment-summary">
                <h4>Payment Summary</h4>
                <div className="summary-item">
                  <span>Project:</span>
                  <span>{project?.title}</span>
                </div>
                <div className="summary-item">
                  <span>Freelancer:</span>
                  <span>{freelancer?.name}</span>
                </div>
                <div className="summary-item total">
                  <span>Total Amount:</span>
                  <span>₹{amount}</span>
                </div>
              </div>

              <div className="payment-methods">
                <h4>Select Payment Method</h4>
                
                <label className={`payment-method ${paymentMethod === 'upi' ? 'active' : ''}`}>
                  <input
                    type="radio"
                    name="paymentMethod"
                    value="upi"
                    checked={paymentMethod === 'upi'}
                    onChange={(e) => setPaymentMethod(e.target.value)}
                  />
                  <div className="method-content">
                    <CreditCard size={24} />
                    <div>
                      <h5>UPI Payment</h5>
                      <p>Pay using UPI apps like GPay, PhonePe, Paytm</p>
                    </div>
                  </div>
                </label>
              </div>

              <button 
                onClick={() => setPaymentStep('payment')}
                className="continue-btn"
              >
                Continue to Payment
              </button>
            </motion.div>
          )}

          {/* Step 2: Make Payment */}
          {paymentStep === 'payment' && (
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              className="payment-step"
            >
              <div className="upi-payment">
                <h4>UPI Payment</h4>
                <p>Pay ₹{amount} to complete the project payment</p>

                <div className="upi-details">
                  <div className="upi-info">
                    <strong>UPI ID:</strong> {UPI_ID}
                    <button onClick={copyUPIDetails} className="copy-btn">
                      <Copy size={16} />
                      Copy
                    </button>
                  </div>
                  
                  <div className="upi-amount">
                    <strong>Amount:</strong> ₹{amount}
                  </div>
                </div>

                <div className="payment-options">
                  <a 
                    href={generateUPILink()} 
                    className="upi-link-btn"
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    <ExternalLink size={20} />
                    Open UPI App
                  </a>

                  <div className="or-divider">
                    <span>OR</span>
                  </div>

                  <p className="manual-instruction">
                    Manually send ₹{amount} to UPI ID: <strong>{UPI_ID}</strong>
                  </p>
                </div>

                <button 
                  onClick={() => setPaymentStep('proof')}
                  className="continue-btn"
                >
                  I Have Made the Payment
                </button>
              </div>
            </motion.div>
          )}

          {/* Step 3: Upload Proof */}
          {paymentStep === 'proof' && (
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              className="payment-step"
            >
              <div className="proof-upload">
                <h4>Upload Payment Proof</h4>
                <p>Please upload screenshot of your payment confirmation</p>

                <div className="form-group">
                  <label>Transaction ID</label>
                  <input
                    type="text"
                    placeholder="Enter transaction ID from payment app"
                    value={transactionId}
                    onChange={(e) => setTransactionId(e.target.value)}
                  />
                </div>

                <div className="form-group">
                  <label>Payment Screenshot</label>
                  <div className="file-upload">
                    <input
                      type="file"
                      id="proofFile"
                      accept="image/*"
                      onChange={handleFileUpload}
                      hidden
                    />
                    <label htmlFor="proofFile" className="file-upload-label">
                      <Upload size={24} />
                      <span>
                        {proofFile ? proofFile.name : 'Choose screenshot'}
                      </span>
                    </label>

                    {proofPreview && (
                      <div className="file-preview">
                        <img src={proofPreview} alt="Payment proof preview" />
                      </div>
                    )}
                  </div>
                </div>

                <button 
                  onClick={handlePaymentSubmit}
                  disabled={loading || !transactionId.trim() || !proofFile}
                  className="submit-btn"
                >
                  {loading ? (
                    <>
                      <div className="loading-spinner"></div>
                      Submitting...
                    </>
                  ) : (
                    <>
                      <CheckCircle size={20} />
                      Submit Payment Proof
                    </>
                  )}
                </button>
              </div>
            </motion.div>
          )}

          {/* Step 4: Success */}
          {paymentStep === 'success' && (
            <motion.div
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              className="payment-step success-step"
            >
              <div className="success-icon">
                <CheckCircle size={64} />
              </div>
              <h4>Payment Submitted Successfully!</h4>
              <p>
                Your payment proof has been submitted and is being reviewed. 
                You will be notified once the payment is confirmed.
              </p>
              <div className="loading-spinner"></div>
              <p>Redirecting...</p>
            </motion.div>
          )}
        </div>
      </motion.div>
    </div>
  );
};

export default PaymentModal;