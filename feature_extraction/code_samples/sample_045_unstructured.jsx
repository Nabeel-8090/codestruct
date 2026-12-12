import React, { useState } from 'react';

export default function AccountSetupWizard({ defaultEmail, defaultOrg, defaultPlan, onFinish }) {
  const [step, setStep] = useState(0);
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [email, setEmail] = useState(defaultEmail || '');
  const [phone, setPhone] = useState('');
  const [jobRole, setJobRole] = useState('admin');
  const [orgName, setOrgName] = useState(defaultOrg || '');
  const [orgSlug, setOrgSlug] = useState('');
  const [region, setRegion] = useState('us-east');
  const [teamCount, setTeamCount] = useState('1-10');
  const [plan, setPlan] = useState(defaultPlan || 'growth');
  const [cycle, setCycle] = useState('monthly');
  const [cardNum, setCardNum] = useState('');
  const [expiry, setExpiry] = useState('');
  const [cvc, setCvc] = useState('');
  const [zip, setZip] = useState('');
  const [taxId, setTaxId] = useState('');
  const [termsOk, setTermsOk] = useState(false);
  const [errs, setErrs] = useState({});
  const [busy, setBusy] = useState(false);
  const [serverMsg, setServerMsg] = useState('');

  const handleNextStep = () => {
    const nextErrs = {};
    if (step === 0) {
      if (firstName.trim().length < 2) nextErrs.firstName = 'First name required (min 2 chars).';
      if (lastName.trim().length < 2) nextErrs.lastName = 'Last name required (min 2 chars).';
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) nextErrs.email = 'Invalid email format.';
      if (phone.trim() && !/^[+\d\s()-]{7,20}$/.test(phone.trim())) nextErrs.phone = 'Invalid phone format.';
    } else if (step === 1) {
      if (orgName.trim().length < 3) nextErrs.orgName = 'Workspace name must be at least 3 chars.';
      if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(orgSlug.trim())) nextErrs.orgSlug = 'Use lowercase letters, numbers, and hyphens.';
      if (!region) nextErrs.region = 'Select a region.';
    } else if (step === 2) {
      const rawCard = cardNum.replace(/\s+/g, '');
      if (!/^\d{13,19}$/.test(rawCard)) nextErrs.cardNum = 'Card number must be 13-19 digits.';
      if (!/^(0[1-9]|1[0-2])\/\d{2}$/.test(expiry.trim())) nextErrs.expiry = 'Use MM/YY format.';
      if (!/^\d{3,4}$/.test(cvc.trim())) nextErrs.cvc = 'CVC must be 3 or 4 digits.';
      if (zip.trim().length < 3) nextErrs.zip = 'Postal code is required.';
    }
    setErrs(nextErrs);
    if (Object.keys(nextErrs).length === 0) {
      setStep(step + 1);
    }
  };

  const handleFinalSubmit = async (e) => {
    e.preventDefault();
    const nextErrs = {};
    if (!termsOk) {
      nextErrs.termsOk = 'Please accept the terms before submitting.';
    }
    setErrs(nextErrs);
    if (Object.keys(nextErrs).length > 0) return;

    setBusy(true);
    setServerMsg('');
    try {
      if (onFinish) {
        await onFinish({
          fullName: `${firstName.trim()} ${lastName.trim()}`,
          email: email.trim(),
          phone: phone.trim(),
          jobRole,
          orgName: orgName.trim(),
          orgSlug: orgSlug.trim(),
          region,
          teamCount,
          plan,
          cycle,
          cardLast4: cardNum.replace(/\s+/g, '').slice(-4),
          zip: zip.trim(),
          taxId: taxId.trim(),
        });
      }
    } catch (err) {
      setServerMsg(err && err.message ? err.message : 'Failed to create account.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <form onSubmit={handleFinalSubmit} style={{ maxWidth: 580, margin: '0 auto', border: '1px solid #d1d5db', borderRadius: 12, padding: 20, backgroundColor: '#fff' }}>
      <h2 style={{ margin: '0 0 12px', fontSize: 18 }}>Workspace Setup Wizard</h2>
      <div style={{ display: 'flex', gap: 6, marginBottom: 18 }}>
        <div onClick={() => step > 0 && setStep(0)} style={{ flex: 1, padding: 8, textAlign: 'center', fontSize: 12, borderRadius: 6, cursor: step > 0 ? 'pointer' : 'default', backgroundColor: step === 0 ? '#2563eb' : step > 0 ? '#dbeafe' : '#f3f4f6', color: step === 0 ? '#fff' : '#1e3a8a', fontWeight: 600 }}>1. Profile</div>
        <div onClick={() => step > 1 && setStep(1)} style={{ flex: 1, padding: 8, textAlign: 'center', fontSize: 12, borderRadius: 6, cursor: step > 1 ? 'pointer' : 'default', backgroundColor: step === 1 ? '#2563eb' : step > 1 ? '#dbeafe' : '#f3f4f6', color: step === 1 ? '#fff' : step > 1 ? '#1e3a8a' : '#6b7280', fontWeight: 600 }}>2. Workspace</div>
        <div onClick={() => step > 2 && setStep(2)} style={{ flex: 1, padding: 8, textAlign: 'center', fontSize: 12, borderRadius: 6, cursor: step > 2 ? 'pointer' : 'default', backgroundColor: step === 2 ? '#2563eb' : step > 2 ? '#dbeafe' : '#f3f4f6', color: step === 2 ? '#fff' : step > 2 ? '#1e3a8a' : '#6b7280', fontWeight: 600 }}>3. Billing</div>
        <div style={{ flex: 1, padding: 8, textAlign: 'center', fontSize: 12, borderRadius: 6, backgroundColor: step === 3 ? '#2563eb' : '#f3f4f6', color: step === 3 ? '#fff' : '#6b7280', fontWeight: 600 }}>4. Review</div>
      </div>

      {serverMsg ? <div style={{ padding: 10, backgroundColor: '#fee2e2', color: '#991b1b', borderRadius: 6, marginBottom: 12, fontSize: 13 }}>{serverMsg}</div> : null}

      {step === 0 ? (
        <div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10, marginBottom: 12 }}>
            <div>
              <label style={{ display: 'block', fontSize: 12, fontWeight: 600, marginBottom: 4 }}>First Name</label>
              <input type="text" value={firstName} onChange={(e) => { setFirstName(e.target.value); if (errs.firstName) setErrs({ ...errs, firstName: '' }); }} style={{ width: '100%', padding: 8, border: '1px solid #d1d5db', borderRadius: 6 }} />
              {errs.firstName ? <div style={{ color: '#dc2626', fontSize: 11, marginTop: 3 }}>{errs.firstName}</div> : null}
            </div>
            <div>
              <label style={{ display: 'block', fontSize: 12, fontWeight: 600, marginBottom: 4 }}>Last Name</label>
              <input type="text" value={lastName} onChange={(e) => { setLastName(e.target.value); if (errs.lastName) setErrs({ ...errs, lastName: '' }); }} style={{ width: '100%', padding: 8, border: '1px solid #d1d5db', borderRadius: 6 }} />
              {errs.lastName ? <div style={{ color: '#dc2626', fontSize: 11, marginTop: 3 }}>{errs.lastName}</div> : null}
            </div>
          </div>
          <div style={{ marginBottom: 12 }}>
            <label style={{ display: 'block', fontSize: 12, fontWeight: 600, marginBottom: 4 }}>Work Email</label>
            <input type="email" value={email} onChange={(e) => { setEmail(e.target.value); if (errs.email) setErrs({ ...errs, email: '' }); }} style={{ width: '100%', padding: 8, border: '1px solid #d1d5db', borderRadius: 6 }} />
            {errs.email ? <div style={{ color: '#dc2626', fontSize: 11, marginTop: 3 }}>{errs.email}</div> : null}
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
            <div>
              <label style={{ display: 'block', fontSize: 12, fontWeight: 600, marginBottom: 4 }}>Phone (Optional)</label>
              <input type="text" value={phone} onChange={(e) => { setPhone(e.target.value); if (errs.phone) setErrs({ ...errs, phone: '' }); }} style={{ width: '100%', padding: 8, border: '1px solid #d1d5db', borderRadius: 6 }} />
              {errs.phone ? <div style={{ color: '#dc2626', fontSize: 11, marginTop: 3 }}>{errs.phone}</div> : null}
            </div>
            <div>
              <label style={{ display: 'block', fontSize: 12, fontWeight: 600, marginBottom: 4 }}>Role</label>
              <select value={jobRole} onChange={(e) => setJobRole(e.target.value)} style={{ width: '100%', padding: 8, border: '1px solid #d1d5db', borderRadius: 6 }}>
                <option value="admin">Administrator</option>
                <option value="manager">Manager</option>
                <option value="engineer">Engineer</option>
              </select>
            </div>
          </div>
        </div>
      ) : step === 1 ? (
        <div>
          <div style={{ marginBottom: 12 }}>
            <label style={{ display: 'block', fontSize: 12, fontWeight: 600, marginBottom: 4 }}>Workspace Name</label>
            <input
              type="text"
              value={orgName}
              onChange={(e) => {
                const v = e.target.value;
                setOrgName(v);
                setOrgSlug(v.toLowerCase().trim().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, ''));
                if (errs.orgName) setErrs({ ...errs, orgName: '' });
              }}
              style={{ width: '100%', padding: 8, border: '1px solid #d1d5db', borderRadius: 6 }}
            />
            {errs.orgName ? <div style={{ color: '#dc2626', fontSize: 11, marginTop: 3 }}>{errs.orgName}</div> : null}
          </div>
          <div style={{ marginBottom: 12 }}>
            <label style={{ display: 'block', fontSize: 12, fontWeight: 600, marginBottom: 4 }}>Workspace URL Slug</label>
            <input type="text" value={orgSlug} onChange={(e) => { setOrgSlug(e.target.value.toLowerCase()); if (errs.orgSlug) setErrs({ ...errs, orgSlug: '' }); }} style={{ width: '100%', padding: 8, border: '1px solid #d1d5db', borderRadius: 6 }} />
            {errs.orgSlug ? <div style={{ color: '#dc2626', fontSize: 11, marginTop: 3 }}>{errs.orgSlug}</div> : null}
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
            <div>
              <label style={{ display: 'block', fontSize: 12, fontWeight: 600, marginBottom: 4 }}>Region</label>
              <select value={region} onChange={(e) => setRegion(e.target.value)} style={{ width: '100%', padding: 8, border: '1px solid #d1d5db', borderRadius: 6 }}>
                <option value="us-east">US East</option>
                <option value="eu-west">EU West</option>
                <option value="ap-south">Asia Pacific</option>
              </select>
            </div>
            <div>
              <label style={{ display: 'block', fontSize: 12, fontWeight: 600, marginBottom: 4 }}>Team Size</label>
              <select value={teamCount} onChange={(e) => setTeamCount(e.target.value)} style={{ width: '100%', padding: 8, border: '1px solid #d1d5db', borderRadius: 6 }}>
                <option value="1-10">1-10</option>
                <option value="11-50">11-50</option>
                <option value="51+">51+</option>
              </select>
            </div>
          </div>
        </div>
      ) : step === 2 ? (
        <div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10, marginBottom: 12 }}>
            <div>
              <label style={{ display: 'block', fontSize: 12, fontWeight: 600, marginBottom: 4 }}>Plan</label>
              <select value={plan} onChange={(e) => setPlan(e.target.value)} style={{ width: '100%', padding: 8, border: '1px solid #d1d5db', borderRadius: 6 }}>
                <option value="starter">Starter ($15/mo)</option>
                <option value="growth">Growth ($39/mo)</option>
                <option value="enterprise">Enterprise ($99/mo)</option>
              </select>
            </div>
            <div>
              <label style={{ display: 'block', fontSize: 12, fontWeight: 600, marginBottom: 4 }}>Billing Cycle</label>
              <select value={cycle} onChange={(e) => setCycle(e.target.value)} style={{ width: '100%', padding: 8, border: '1px solid #d1d5db', borderRadius: 6 }}>
                <option value="monthly">Monthly</option>
                <option value="annual">Annual (20% off)</option>
              </select>
            </div>
          </div>
          <div style={{ marginBottom: 12 }}>
            <label style={{ display: 'block', fontSize: 12, fontWeight: 600, marginBottom: 4 }}>Card Number</label>
            <input type="text" value={cardNum} onChange={(e) => { setCardNum(e.target.value); if (errs.cardNum) setErrs({ ...errs, cardNum: '' }); }} placeholder="4242 4242 4242 4242" style={{ width: '100%', padding: 8, border: '1px solid #d1d5db', borderRadius: 6 }} />
            {errs.cardNum ? <div style={{ color: '#dc2626', fontSize: 11, marginTop: 3 }}>{errs.cardNum}</div> : null}
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 8, marginBottom: 12 }}>
            <div>
              <label style={{ display: 'block', fontSize: 12, fontWeight: 600, marginBottom: 4 }}>Expiry</label>
              <input type="text" value={expiry} onChange={(e) => { setExpiry(e.target.value); if (errs.expiry) setErrs({ ...errs, expiry: '' }); }} placeholder="MM/YY" style={{ width: '100%', padding: 8, border: '1px solid #d1d5db', borderRadius: 6 }} />
              {errs.expiry ? <div style={{ color: '#dc2626', fontSize: 11, marginTop: 3 }}>{errs.expiry}</div> : null}
            </div>
            <div>
              <label style={{ display: 'block', fontSize: 12, fontWeight: 600, marginBottom: 4 }}>CVC</label>
              <input type="text" value={cvc} onChange={(e) => { setCvc(e.target.value); if (errs.cvc) setErrs({ ...errs, cvc: '' }); }} placeholder="123" style={{ width: '100%', padding: 8, border: '1px solid #d1d5db', borderRadius: 6 }} />
              {errs.cvc ? <div style={{ color: '#dc2626', fontSize: 11, marginTop: 3 }}>{errs.cvc}</div> : null}
            </div>
            <div>
              <label style={{ display: 'block', fontSize: 12, fontWeight: 600, marginBottom: 4 }}>Postal Code</label>
              <input type="text" value={zip} onChange={(e) => { setZip(e.target.value); if (errs.zip) setErrs({ ...errs, zip: '' }); }} placeholder="94107" style={{ width: '100%', padding: 8, border: '1px solid #d1d5db', borderRadius: 6 }} />
              {errs.zip ? <div style={{ color: '#dc2626', fontSize: 11, marginTop: 3 }}>{errs.zip}</div> : null}
            </div>
          </div>
          <div>
            <label style={{ display: 'block', fontSize: 12, fontWeight: 600, marginBottom: 4 }}>Tax ID (Optional)</label>
            <input type="text" value={taxId} onChange={(e) => setTaxId(e.target.value)} style={{ width: '100%', padding: 8, border: '1px solid #d1d5db', borderRadius: 6 }} />
          </div>
        </div>
      ) : (
        <div>
          <div style={{ backgroundColor: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: 8, padding: 14, fontSize: 13, lineHeight: 1.7, marginBottom: 14 }}>
            <div><strong>Profile:</strong> {firstName} {lastName} ({email}) — {jobRole}</div>
            <div><strong>Workspace:</strong> {orgName} (/{orgSlug}) • {region} • {teamCount} members</div>
            <div><strong>Billing:</strong> {plan} ({cycle}) • Card **** {cardNum.replace(/\s+/g, '').slice(-4) || '----'}</div>
          </div>
          <label style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 13 }}>
            <input type="checkbox" checked={termsOk} onChange={(e) => { setTermsOk(e.target.checked); if (errs.termsOk) setErrs({ ...errs, termsOk: '' }); }} />
            <span>I accept the platform terms of service and recurring billing authorization.</span>
          </label>
          {errs.termsOk ? <div style={{ color: '#dc2626', fontSize: 11, marginTop: 4 }}>{errs.termsOk}</div> : null}
        </div>
      )}

      <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 18, paddingTop: 12, borderTop: '1px solid #e5e7eb' }}>
        <button type="button" disabled={step === 0} onClick={() => { setErrs({}); setStep(step - 1); }} style={{ padding: '8px 16px' }}>
          Back
        </button>
        {step < 3 ? (
          <button type="button" onClick={handleNextStep} style={{ padding: '8px 18px', backgroundColor: '#2563eb', color: '#fff', border: 'none', borderRadius: 6, fontWeight: 600 }}>
            Next
          </button>
        ) : (
          <button type="submit" disabled={busy} style={{ padding: '8px 18px', backgroundColor: '#16a34a', color: '#fff', border: 'none', borderRadius: 6, fontWeight: 600 }}>
            {busy ? 'Submitting...' : 'Finish Setup'}
          </button>
        )}
      </div>
    </form>
  );
}
