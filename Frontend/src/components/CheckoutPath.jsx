import React from 'react';
import '../CartStyles/CheckoutPath.css';

const steps = ['Shipping', 'Confirm', 'Payment'];

const CheckoutPath = ({ activeStep = 0 }) => {
  return (
    <div className="checkoutPath page-shell">
      <div className="nova-steps">
        {steps.map((label, index) => {
          const completed = index < activeStep;
          const active = index === activeStep;

          return (
            <React.Fragment key={label}>
              {index > 0 ? <span className="nova-step-sep">/</span> : null}
              <span
                className={`nova-step ${active || completed ? 'is-active' : ''}`}
              >
                <span className="nova-step-index">
                  {String(index + 1).padStart(2, '0')}
                </span>
                {label}
              </span>
            </React.Fragment>
          );
        })}
      </div>
    </div>
  );
};

export default CheckoutPath;
