"""
Loan Contract Templates for Agentic Contract Shield

Contains embedded ToS-style contract templates for each loan type,
with placeholder tokens for personalization.
"""

LOAN_TEMPLATES: dict[str, str] = {
    "home_loan": """APEXBANK HOME LOAN AGREEMENT — TERMS AND CONDITIONS

This Home Loan Agreement ("Agreement") is entered into between ApexBank Financial Services ("Lender") and the Borrower identified below.

1. LOAN PURPOSE
This loan is granted exclusively for the purchase, construction, or renovation of residential property. Any diversion of funds to non-housing purposes shall constitute a breach of this Agreement and may result in immediate recall of the outstanding balance.

2. INTEREST RATE AND REPAYMENT
2.1. The interest rate shall be a floating rate benchmarked to the Lender's internal benchmark rate, subject to change at the sole discretion of the Lender with 30 days' prior notice.
2.2. EMI payments are due on the 5th of each calendar month. A grace period of 5 business days is allowed, after which a late payment fee of 2% of the EMI amount shall apply.
2.3. Prepayment is permitted after a lock-in period of 12 months. Prepayment charges of 3% of the outstanding principal shall apply for fixed-rate loans.

3. COLLATERAL AND SECURITY
3.1. The property purchased with this loan shall serve as primary collateral.
3.2. The Lender reserves the right to conduct periodic inspections of the property.
3.3. The Borrower shall maintain comprehensive insurance on the property throughout the loan tenure, with the Lender named as loss payee.

4. DATA COLLECTION AND PRIVACY
4.1. The Lender shall collect and process personal data including but not limited to: financial records, employment history, credit scores, property valuation reports, and identification documents.
4.2. This data may be shared with credit bureaus, insurance partners, valuation agencies, and regulatory authorities as required.
4.3. The Borrower consents to automated credit scoring and risk profiling using the collected data.
4.4. Data shall be retained for the duration of the loan plus 8 years after closure for regulatory compliance.

5. DEFAULT AND REMEDIES
5.1. In the event of three consecutive missed payments, the Lender may initiate recovery proceedings including but not limited to: property seizure, legal action, and credit score reporting.
5.2. The Borrower waives the right to contest automated default determinations made by the Lender's risk assessment systems.

6. ARBITRATION
All disputes arising from this Agreement shall be settled through binding arbitration administered by the Lender's designated arbitration panel. The Borrower waives the right to pursue class-action litigation.

7. MODIFICATION OF TERMS
The Lender reserves the right to modify any terms of this Agreement with 30 days' written notice. Continued use of the loan facility after notification shall constitute acceptance of modified terms.

8. GOVERNING LAW
This Agreement shall be governed by and construed in accordance with applicable national banking regulations and the European General Data Protection Regulation (GDPR) where applicable.""",

    "car_loan": """APEXBANK AUTO LOAN AGREEMENT — TERMS AND CONDITIONS

This Auto Loan Agreement ("Agreement") is entered into between ApexBank Financial Services ("Lender") and the Borrower identified below.

1. LOAN PURPOSE
This loan is exclusively for the purchase of a new or pre-owned motor vehicle. The vehicle shall serve as collateral for the loan.

2. INTEREST RATE AND REPAYMENT
2.1. The interest rate is fixed for the first 12 months and converts to a variable rate thereafter, adjusted quarterly based on market conditions.
2.2. Monthly installments are due on the 1st of each month. Late payments beyond 7 days incur a penalty of 1.5% of the installment amount.
2.3. Early repayment is allowed after 6 months with a flat 2% exit fee on the remaining balance.

3. VEHICLE OWNERSHIP AND INSURANCE
3.1. The vehicle's registration document shall be held by the Lender until full repayment.
3.2. Comprehensive vehicle insurance is mandatory and must list the Lender as a co-beneficiary.
3.3. The Borrower shall not sell, lease, or transfer the vehicle without prior written consent from the Lender.

4. DATA COLLECTION AND PRIVACY
4.1. The Lender collects personal and financial data including: identity documents, income proof, bank statements, employment records, and driving history.
4.2. The Lender may install GPS tracking devices in the financed vehicle for asset recovery purposes. The Borrower consents to continuous location tracking.
4.3. Collected data may be shared with insurance companies, vehicle dealers, debt recovery agencies, and affiliate marketing partners for promotional purposes.
4.4. The Borrower's data may be used for profiling and targeted marketing by the Lender and its partners indefinitely.

5. DEFAULT AND REPOSSESSION
5.1. Upon two consecutive missed payments, the Lender may repossess the vehicle without prior court order.
5.2. After repossession, the Borrower remains liable for any shortfall between the sale price and outstanding balance, plus repossession costs.
5.3. The Borrower waives all rights to challenge the valuation of the repossessed vehicle.

6. DISPUTE RESOLUTION
All disputes shall be resolved exclusively through the Lender's internal grievance process. If unresolved, binding arbitration shall be conducted by a panel selected by the Lender. Class actions are waived.

7. AMENDMENT CLAUSE
The Lender may amend these terms at any time. The Borrower will be notified via the email address on file. Failure to object within 14 days constitutes acceptance.

8. GOVERNING LAW
This Agreement is governed by applicable national consumer credit and banking laws, and GDPR where applicable.""",

    "education_loan": """APEXBANK EDUCATION LOAN AGREEMENT — TERMS AND CONDITIONS

This Education Loan Agreement ("Agreement") is entered into between ApexBank Financial Services ("Lender") and the Borrower/Student identified below.

1. LOAN PURPOSE
This loan covers tuition fees, living expenses, books, equipment, and related educational costs at an accredited institution.

2. INTEREST RATE AND REPAYMENT
2.1. Interest accrues from the date of first disbursement. During the study period plus a 6-month grace period, only interest payments are required.
2.2. Full EMI repayment begins after the grace period. The repayment tenure shall not exceed 15 years.
2.3. The interest rate is variable, reviewed annually, and adjusted based on the Lender's benchmark rate. No cap is placed on upward rate adjustments.
2.4. There are no prepayment penalties for education loans.

3. CO-BORROWER AND GUARANTOR
3.1. A co-borrower (parent/guardian) is required for all education loans.
3.2. The co-borrower is equally liable for the full loan amount and agrees to the same terms.
3.3. If the primary borrower defaults, the co-borrower's assets may be attached without separate legal proceedings.

4. DATA COLLECTION AND PRIVACY
4.1. The Lender collects data from both the borrower and co-borrower including: academic records, identity documents, income proof, family financial details, and academic performance reports.
4.2. Academic performance data may be collected directly from the educational institution. Poor academic performance may trigger a review of the loan facility.
4.3. Personal data will be shared with credit bureaus, educational institutions, scholarship bodies, and government education departments.
4.4. All data collected shall be retained permanently in the Lender's databases for alumni tracking and future product offerings.

5. ACADEMIC REQUIREMENTS
5.1. The Borrower must maintain satisfactory academic progress as defined by the institution. Failure to do so may result in suspension of further disbursements.
5.2. The Lender reserves the right to terminate the loan and demand full repayment if the student drops out or is expelled.

6. DEFAULT
6.1. Education loans are not dischargeable in bankruptcy proceedings.
6.2. In case of default, the Lender may pursue recovery from both the borrower and co-borrower simultaneously, including wage garnishment and asset seizure.
6.3. Credit reporting of default will be applied to both the borrower and co-borrower.

7. DISPUTE RESOLUTION
Disputes must first be raised through the Lender's online portal within 30 days of the event. Unresolved disputes are subject to binding arbitration. The Borrower and co-borrower waive rights to court proceedings and class actions.

8. MODIFICATIONS
Terms may be updated unilaterally by the Lender. Changes are communicated via the Borrower's registered email. Continued drawdown of funds constitutes acceptance.

9. GOVERNING LAW
This Agreement is subject to national education lending regulations and GDPR where applicable.""",

    "personal_loan": """APEXBANK PERSONAL LOAN AGREEMENT — TERMS AND CONDITIONS

This Personal Loan Agreement ("Agreement") is entered into between ApexBank Financial Services ("Lender") and the Borrower identified below.

1. LOAN PURPOSE
This is an unsecured personal loan that may be used for any lawful purpose including debt consolidation, home improvement, medical expenses, travel, or other personal needs. The Lender reserves the right to verify the stated purpose of the loan.

2. INTEREST RATE AND REPAYMENT
2.1. The interest rate is fixed for the entire loan tenure and is determined based on the Borrower's credit profile at the time of approval.
2.2. Monthly installments are due on the 10th of each month. A grace period of 3 business days is allowed, after which a late payment fee of 2.5% of the EMI amount shall apply.
2.3. The maximum loan tenure is 7 years. Early repayment is permitted after 3 months with no prepayment penalty.
2.4. The Lender reserves the right to adjust the interest rate in the event of a material change in the Borrower's creditworthiness.

3. ELIGIBILITY AND INCOME VERIFICATION
3.1. The Borrower must be a salaried or self-employed individual with a minimum annual income as specified by the Lender.
3.2. The Lender may request updated income documentation at any time during the loan tenure and may adjust the loan terms accordingly.
3.3. Misrepresentation of income or employment status constitutes fraud and grounds for immediate loan recall.

4. DATA COLLECTION AND PRIVACY
4.1. The Lender collects personal data including: identity documents, income proof, bank statements, employment records, credit history, and social media profiles for identity verification.
4.2. The Borrower consents to the Lender accessing credit bureau records at any time during the loan tenure without prior notification.
4.3. Personal data may be shared with debt collection agencies, credit bureaus, affiliate financial product partners, and marketing agencies for cross-selling purposes.
4.4. The Borrower's data will be retained for 10 years after loan closure and may be used for product development and targeted offers indefinitely.

5. DEFAULT AND COLLECTION
5.1. Upon two consecutive missed payments, the Lender may declare the full outstanding amount immediately due and payable.
5.2. The Lender may engage third-party collection agencies and report default to all major credit bureaus.
5.3. The Borrower shall be liable for all collection costs, legal fees, and associated charges.
5.4. The Borrower waives the right to dispute automated collection notices generated by the Lender's systems.

6. DISPUTE RESOLUTION
All disputes arising from this Agreement shall be resolved through binding arbitration conducted by a panel appointed by the Lender. The Borrower waives the right to jury trial and class-action participation.

7. AMENDMENT OF TERMS
The Lender may modify the terms of this Agreement with 15 days' notice via email. Failure to object within the notice period constitutes acceptance of modified terms.

8. GOVERNING LAW
This Agreement is governed by applicable consumer lending regulations and GDPR where applicable.""",
}


def get_personalized_contract(loan_type: str, user_data: dict) -> str:
    """
    Return a personalized contract by injecting user data into the template.
    """
    template = LOAN_TEMPLATES.get(loan_type, "")
    if not template:
        return ""

    header = f"""
BORROWER DETAILS
─────────────────────────────────────
Full Name:      {user_data.get('fullName', '[Your Name]')}
Email:          {user_data.get('email', '[Your Email]')}
Address:        {user_data.get('address', '[Your Address]')}
Annual Income:  ${user_data.get('annualIncome', '[Annual Income]')}
Loan Amount:    ${user_data.get('loanAmount', '[Loan Amount]')}
Loan Duration:  {user_data.get('loanDuration', '[Duration]')}
─────────────────────────────────────

"""
    return header + template
