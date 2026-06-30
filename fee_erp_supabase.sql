
SET statement_timeout = 0;
SET lock_timeout = 0;
SET idle_in_transaction_session_timeout = 0;
SET transaction_timeout = 0;
SET client_encoding = 'UTF8';
SET standard_conforming_strings = on;
SET check_function_bodies = false;
SET xmloption = content;
SET client_min_messages = warning;




CREATE TABLE public.academic_years (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    school_id uuid NOT NULL,
    name text NOT NULL,
    start_date date NOT NULL,
    end_date date NOT NULL,
    is_current boolean DEFAULT false NOT NULL,
    created_at timestamp with time zone DEFAULT now() NOT NULL
);




CREATE TABLE public.audit_logs (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    school_id uuid NOT NULL,
    user_id uuid,
    action text NOT NULL,
    entity text NOT NULL,
    entity_id text,
    old_values jsonb,
    new_values jsonb,
    ip_address text,
    user_agent text,
    created_at timestamp with time zone DEFAULT now() NOT NULL
);




CREATE TABLE public.classes (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    school_id uuid NOT NULL,
    name text NOT NULL,
    level integer DEFAULT 0,
    sort_order integer DEFAULT 0,
    created_at timestamp with time zone DEFAULT now() NOT NULL
);





CREATE TABLE public.fee_items (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    school_id uuid NOT NULL,
    name text NOT NULL,
    code text NOT NULL,
    description text,
    is_active boolean DEFAULT true NOT NULL,
    created_at timestamp with time zone DEFAULT now() NOT NULL
);





CREATE TABLE public.fee_structure_lines (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    fee_structure_id uuid NOT NULL,
    fee_item_id uuid NOT NULL,
    amount numeric(12,2) NOT NULL,
    is_optional boolean DEFAULT false NOT NULL
);





CREATE TABLE public.fee_structures (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    school_id uuid NOT NULL,
    academic_year_id uuid NOT NULL,
    term_id uuid NOT NULL,
    class_id uuid NOT NULL,
    name text NOT NULL,
    total_amount numeric(12,2) NOT NULL,
    is_active boolean DEFAULT true NOT NULL,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    updated_at timestamp with time zone DEFAULT now() NOT NULL
);





CREATE TABLE public.guardian_portal_tokens (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    guardian_id uuid NOT NULL,
    school_id uuid NOT NULL,
    token text NOT NULL,
    phone text NOT NULL,
    is_session boolean DEFAULT false NOT NULL,
    expires_at timestamp with time zone NOT NULL,
    used_at timestamp with time zone,
    created_at timestamp with time zone DEFAULT now() NOT NULL
);





CREATE TABLE public.guardians (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    school_id uuid NOT NULL,
    first_name text NOT NULL,
    last_name text NOT NULL,
    phone text NOT NULL,
    email text,
    id_number text,
    address text,
    portal_enabled boolean DEFAULT false NOT NULL,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    updated_at timestamp with time zone DEFAULT now() NOT NULL
);





CREATE TABLE public.payments (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    school_id uuid NOT NULL,
    student_id uuid NOT NULL,
    student_fee_account_id uuid,
    amount numeric(12,2) NOT NULL,
    prev_paid numeric(12,2) DEFAULT '0'::numeric NOT NULL,
    total_paid numeric(12,2) DEFAULT '0'::numeric NOT NULL,
    balance_after numeric(12,2) DEFAULT '0'::numeric NOT NULL,
    overpaid numeric(12,2) DEFAULT '0'::numeric NOT NULL,
    payment_method text NOT NULL,
    payment_status text DEFAULT 'success'::text NOT NULL,
    reference text,
    receipt_no text,
    slip_ref text,
    notes text,
    source text DEFAULT 'bursar'::text NOT NULL,
    merchant_request_id text,
    checkout_request_id text,
    mpesa_receipt_no text,
    mpesa_phone text,
    result_code integer,
    result_desc text,
    request_payload jsonb,
    response_payload jsonb,
    callback_payload jsonb,
    guardian_phone text,
    guardian_name text,
    sms_status text,
    sms_message_id text,
    sms_cost text,
    sms_message text,
    recorded_by_id uuid,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    updated_at timestamp with time zone DEFAULT now() NOT NULL
);




CREATE TABLE public.permissions (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    module text NOT NULL,
    action text NOT NULL,
    description text
);



--
-- Name: role_permissions; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.role_permissions (
    role_id uuid NOT NULL,
    permission_id uuid NOT NULL
);





CREATE TABLE public.roles (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    school_id uuid NOT NULL,
    name text NOT NULL,
    slug text NOT NULL,
    description text,
    is_system boolean DEFAULT false NOT NULL,
    created_at timestamp with time zone DEFAULT now() NOT NULL
);




CREATE TABLE public.schools (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    name text NOT NULL,
    slug text NOT NULL,
    logo_url text,
    paybill_number text,
    settings jsonb DEFAULT '{}'::jsonb,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    updated_at timestamp with time zone DEFAULT now() NOT NULL
);




CREATE TABLE public.sms_broadcasts (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    school_id uuid NOT NULL,
    message text NOT NULL,
    target text DEFAULT 'all'::text NOT NULL,
    success_count integer DEFAULT 0 NOT NULL,
    fail_count integer DEFAULT 0 NOT NULL,
    sent_by_id uuid,
    created_at timestamp with time zone DEFAULT now() NOT NULL
);





CREATE TABLE public.sms_messages (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    school_id uuid NOT NULL,
    phone text NOT NULL,
    message text NOT NULL,
    template_id uuid,
    status text DEFAULT 'pending'::text NOT NULL,
    message_id text,
    cost text,
    student_id uuid,
    payment_id uuid,
    sent_by_id uuid,
    created_at timestamp with time zone DEFAULT now() NOT NULL
);




CREATE TABLE public.sms_templates (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    school_id uuid NOT NULL,
    name text NOT NULL,
    slug text NOT NULL,
    body text NOT NULL,
    is_active boolean DEFAULT true NOT NULL,
    created_at timestamp with time zone DEFAULT now() NOT NULL
);




CREATE TABLE public.streams (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    class_id uuid NOT NULL,
    name text NOT NULL,
    created_at timestamp with time zone DEFAULT now() NOT NULL
);





CREATE TABLE public.student_fee_accounts (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    school_id uuid NOT NULL,
    student_id uuid NOT NULL,
    fee_structure_id uuid NOT NULL,
    academic_year_id uuid NOT NULL,
    term_id uuid NOT NULL,
    expected_amount numeric(12,2) NOT NULL,
    discount_amount numeric(12,2) DEFAULT '0'::numeric NOT NULL,
    scholarship_amount numeric(12,2) DEFAULT '0'::numeric NOT NULL,
    paid_amount numeric(12,2) DEFAULT '0'::numeric NOT NULL,
    balance numeric(12,2) DEFAULT '0'::numeric NOT NULL,
    status text DEFAULT 'active'::text NOT NULL,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    updated_at timestamp with time zone DEFAULT now() NOT NULL
);




CREATE TABLE public.student_guardians (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    student_id uuid NOT NULL,
    guardian_id uuid NOT NULL,
    relationship text NOT NULL,
    is_primary boolean DEFAULT false NOT NULL,
    receives_sms boolean DEFAULT true NOT NULL,
    created_at timestamp with time zone DEFAULT now() NOT NULL
);





CREATE TABLE public.students (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    school_id uuid NOT NULL,
    admission_no text NOT NULL,
    first_name text NOT NULL,
    last_name text NOT NULL,
    gender text,
    date_of_birth date,
    photo_url text,
    class_id uuid,
    stream_id uuid,
    status text DEFAULT 'active'::text NOT NULL,
    enrolled_at date,
    graduated_at date,
    transfer_details jsonb,
    notes text,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    updated_at timestamp with time zone DEFAULT now() NOT NULL
);





CREATE TABLE public.terms (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    school_id uuid NOT NULL,
    academic_year_id uuid NOT NULL,
    name text NOT NULL,
    term_number integer NOT NULL,
    start_date date NOT NULL,
    end_date date NOT NULL,
    is_current boolean DEFAULT false NOT NULL,
    created_at timestamp with time zone DEFAULT now() NOT NULL
);





CREATE TABLE public.users (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    school_id uuid NOT NULL,
    role_id uuid NOT NULL,
    email text NOT NULL,
    password_hash text NOT NULL,
    name text NOT NULL,
    phone text,
    avatar_url text,
    status text DEFAULT 'active'::text NOT NULL,
    mfa_enabled boolean DEFAULT false NOT NULL,
    last_login_at timestamp with time zone,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    updated_at timestamp with time zone DEFAULT now() NOT NULL
);





-- Data for academic_years
INSERT INTO public.academic_years (id, school_id, name, start_date, end_date, is_current, created_at) VALUES ('fa4d44e7-9898-4b30-aeb7-40169d88a458', '71bae9a8-c1d1-4a06-afd8-8f5688d5ca97', '2026/2027', '2026-01-01', '2027-12-31', TRUE, '2026-06-26 00:13:55.104539+03');









-- Data for classes
INSERT INTO public.classes (id, school_id, name, level, sort_order, created_at) VALUES ('ef38a07b-b3ed-42d5-9c2e-9083b9651067', '71bae9a8-c1d1-4a06-afd8-8f5688d5ca97', 'Form 1', 1, 1, '2026-06-26 00:13:55.108188+03');
INSERT INTO public.classes (id, school_id, name, level, sort_order, created_at) VALUES ('a7187be2-d819-438a-863e-a8f774cba2f8', '71bae9a8-c1d1-4a06-afd8-8f5688d5ca97', 'Form 2', 2, 2, '2026-06-26 00:13:55.114976+03');
INSERT INTO public.classes (id, school_id, name, level, sort_order, created_at) VALUES ('aa71cd24-8339-4cce-96af-c48b00d26a3f', '71bae9a8-c1d1-4a06-afd8-8f5688d5ca97', 'Form 3', 3, 3, '2026-06-26 00:13:55.117272+03');
INSERT INTO public.classes (id, school_id, name, level, sort_order, created_at) VALUES ('d785783b-b673-4c19-a03e-dacc1305f777', '71bae9a8-c1d1-4a06-afd8-8f5688d5ca97', 'Form 4', 4, 4, '2026-06-26 00:13:55.119426+03');





-- Data for fee_items
INSERT INTO public.fee_items (id, school_id, name, code, description, is_active, created_at) VALUES ('3b769f8f-f135-460c-891c-885c0987bfea', '71bae9a8-c1d1-4a06-afd8-8f5688d5ca97', 'Tuition', 'TUITION', 'Core tuition fees', TRUE, '2026-06-26 00:13:55.128542+03');
INSERT INTO public.fee_items (id, school_id, name, code, description, is_active, created_at) VALUES ('363b82ca-42a0-43d3-aa60-6347def694d2', '71bae9a8-c1d1-4a06-afd8-8f5688d5ca97', 'Activity Fee', 'ACTIVITY', 'Sports and clubs', TRUE, '2026-06-26 00:13:55.128542+03');
INSERT INTO public.fee_items (id, school_id, name, code, description, is_active, created_at) VALUES ('2c773a0b-44ba-40e8-ab97-7d7ad843f87d', '71bae9a8-c1d1-4a06-afd8-8f5688d5ca97', 'Lunch Fee', 'LUNCH', 'School lunch program', TRUE, '2026-06-26 00:13:55.128542+03');





-- Data for fee_structure_lines
INSERT INTO public.fee_structure_lines (id, fee_structure_id, fee_item_id, amount, is_optional) VALUES ('c6ecc071-89a1-4564-b8bd-ed8da0f29f8c', '5d82d71c-4f5f-4609-9188-6ad3059d32e6', '3b769f8f-f135-460c-891c-885c0987bfea', 17500.00, FALSE);
INSERT INTO public.fee_structure_lines (id, fee_structure_id, fee_item_id, amount, is_optional) VALUES ('bbff8c18-2cca-493a-98cb-93f69880c526', '5d82d71c-4f5f-4609-9188-6ad3059d32e6', '363b82ca-42a0-43d3-aa60-6347def694d2', 2000.00, FALSE);
INSERT INTO public.fee_structure_lines (id, fee_structure_id, fee_item_id, amount, is_optional) VALUES ('c2097186-982d-404e-a8e1-5834a379a95c', '5d82d71c-4f5f-4609-9188-6ad3059d32e6', '2c773a0b-44ba-40e8-ab97-7d7ad843f87d', 3000.00, FALSE);
INSERT INTO public.fee_structure_lines (id, fee_structure_id, fee_item_id, amount, is_optional) VALUES ('b6c58979-5073-4b95-aa78-5551732217eb', 'c4bdb5c6-44c1-4115-a61e-fd06880d430c', '3b769f8f-f135-460c-891c-885c0987bfea', 20000.00, FALSE);
INSERT INTO public.fee_structure_lines (id, fee_structure_id, fee_item_id, amount, is_optional) VALUES ('1451bfc6-b5c5-45eb-a24c-34b8f491a9f2', 'c4bdb5c6-44c1-4115-a61e-fd06880d430c', '363b82ca-42a0-43d3-aa60-6347def694d2', 2000.00, FALSE);
INSERT INTO public.fee_structure_lines (id, fee_structure_id, fee_item_id, amount, is_optional) VALUES ('4201f0b2-29d0-4c09-b1b2-8f80a33085d4', 'c4bdb5c6-44c1-4115-a61e-fd06880d430c', '2c773a0b-44ba-40e8-ab97-7d7ad843f87d', 3000.00, FALSE);
INSERT INTO public.fee_structure_lines (id, fee_structure_id, fee_item_id, amount, is_optional) VALUES ('ae55612b-86ea-4235-a80c-85bc4dbfbc81', '642edede-fd91-4583-8732-874c7391f741', '3b769f8f-f135-460c-891c-885c0987bfea', 22500.00, FALSE);
INSERT INTO public.fee_structure_lines (id, fee_structure_id, fee_item_id, amount, is_optional) VALUES ('56fcd470-b0c0-4f94-b9c1-94613c95142a', '642edede-fd91-4583-8732-874c7391f741', '363b82ca-42a0-43d3-aa60-6347def694d2', 2000.00, FALSE);
INSERT INTO public.fee_structure_lines (id, fee_structure_id, fee_item_id, amount, is_optional) VALUES ('eb1a23da-8d26-4d18-9f4f-5274d3cc947f', '642edede-fd91-4583-8732-874c7391f741', '2c773a0b-44ba-40e8-ab97-7d7ad843f87d', 3000.00, FALSE);
INSERT INTO public.fee_structure_lines (id, fee_structure_id, fee_item_id, amount, is_optional) VALUES ('9dc3fa66-495e-4cee-91f8-155540d07d61', '56262ab4-7bb0-4833-bf03-69c88c9a80bd', '3b769f8f-f135-460c-891c-885c0987bfea', 25000.00, FALSE);
INSERT INTO public.fee_structure_lines (id, fee_structure_id, fee_item_id, amount, is_optional) VALUES ('cf2e1ca4-74d9-43b8-a6fa-548758f65a8b', '56262ab4-7bb0-4833-bf03-69c88c9a80bd', '363b82ca-42a0-43d3-aa60-6347def694d2', 2000.00, FALSE);
INSERT INTO public.fee_structure_lines (id, fee_structure_id, fee_item_id, amount, is_optional) VALUES ('9ab5bc93-8b0b-43ec-be02-a38c70a4f514', '56262ab4-7bb0-4833-bf03-69c88c9a80bd', '2c773a0b-44ba-40e8-ab97-7d7ad843f87d', 3000.00, FALSE);





-- Data for fee_structures
INSERT INTO public.fee_structures (id, school_id, academic_year_id, term_id, class_id, name, total_amount, is_active, created_at, updated_at) VALUES ('5d82d71c-4f5f-4609-9188-6ad3059d32e6', '71bae9a8-c1d1-4a06-afd8-8f5688d5ca97', 'fa4d44e7-9898-4b30-aeb7-40169d88a458', '1ee0830c-1a31-4132-805e-758e91412e98', 'ef38a07b-b3ed-42d5-9c2e-9083b9651067', 'Term 1 — Form 1', 22500.00, TRUE, '2026-06-26 00:13:55.135853+03', '2026-06-26 00:13:55.135853+03');
INSERT INTO public.fee_structures (id, school_id, academic_year_id, term_id, class_id, name, total_amount, is_active, created_at, updated_at) VALUES ('c4bdb5c6-44c1-4115-a61e-fd06880d430c', '71bae9a8-c1d1-4a06-afd8-8f5688d5ca97', 'fa4d44e7-9898-4b30-aeb7-40169d88a458', '1ee0830c-1a31-4132-805e-758e91412e98', 'a7187be2-d819-438a-863e-a8f774cba2f8', 'Term 1 — Form 2', 25000.00, TRUE, '2026-06-26 00:13:55.144299+03', '2026-06-26 00:13:55.144299+03');
INSERT INTO public.fee_structures (id, school_id, academic_year_id, term_id, class_id, name, total_amount, is_active, created_at, updated_at) VALUES ('642edede-fd91-4583-8732-874c7391f741', '71bae9a8-c1d1-4a06-afd8-8f5688d5ca97', 'fa4d44e7-9898-4b30-aeb7-40169d88a458', '1ee0830c-1a31-4132-805e-758e91412e98', 'aa71cd24-8339-4cce-96af-c48b00d26a3f', 'Term 1 — Form 3', 27500.00, TRUE, '2026-06-26 00:13:55.148928+03', '2026-06-26 00:13:55.148928+03');
INSERT INTO public.fee_structures (id, school_id, academic_year_id, term_id, class_id, name, total_amount, is_active, created_at, updated_at) VALUES ('56262ab4-7bb0-4833-bf03-69c88c9a80bd', '71bae9a8-c1d1-4a06-afd8-8f5688d5ca97', 'fa4d44e7-9898-4b30-aeb7-40169d88a458', '1ee0830c-1a31-4132-805e-758e91412e98', 'd785783b-b673-4c19-a03e-dacc1305f777', 'Term 1 — Form 4', 30000.00, TRUE, '2026-06-26 00:13:55.153295+03', '2026-06-26 00:13:55.153295+03');









-- Data for guardians
INSERT INTO public.guardians (id, school_id, first_name, last_name, phone, email, id_number, address, portal_enabled, created_at, updated_at) VALUES ('041d15de-7fe4-4e41-abb3-0035b5a7349c', '71bae9a8-c1d1-4a06-afd8-8f5688d5ca97', 'Enock', 'Wanyama', '0792397476', 'irenendanuwayua@gmail.com', NULL, NULL, TRUE, '2026-06-26 00:59:22.877993+03', '2026-06-26 00:59:22.877993+03');





-- Data for payments
INSERT INTO public.payments (id, school_id, student_id, student_fee_account_id, amount, prev_paid, total_paid, balance_after, overpaid, payment_method, payment_status, reference, receipt_no, slip_ref, notes, source, merchant_request_id, checkout_request_id, mpesa_receipt_no, mpesa_phone, result_code, result_desc, request_payload, response_payload, callback_payload, guardian_phone, guardian_name, sms_status, sms_message_id, sms_cost, sms_message, recorded_by_id, created_at, updated_at) VALUES ('bb56c95a-a734-43f7-a9d3-1aa78c8423f4', '71bae9a8-c1d1-4a06-afd8-8f5688d5ca97', 'bf951e2a-1864-42fc-882b-aa25e218bf05', NULL, 1.00, 0.00, 0.00, 0.00, 0.00, 'mpesa', 'pending', NULL, NULL, NULL, NULL, 'mpesa', '6272-4221-9455-9339acb922d828299', 'ws_CO_26062026010630235792397476', NULL, 254792397476, NULL, NULL, '{"Amount": 1, "PartyA": "254792397476", "PartyB": "174379", "Password": "MTc0Mzc5YmZiMjc5ZjlhYTliZGJjZjE1OGU5N2RkNzFhNDY3Y2QyZTBjODkzMDU5YjEwZjc4ZTZiNzJhZGExZWQyYzkxOTIwMjYwNjI2MDEwNjI5", "Timestamp": "20260626010629", "CallBackURL": "https://maestroafrica.co.ke/daraja/mpesaCallback", "PhoneNumber": "254792397476", "TransactionDesc": "Fernando school fees", "TransactionType": "CustomerPayBillOnline", "AccountReference": "ADM-2026-0001", "BusinessShortCode": "174379"}', '{"ResponseCode": "0", "CustomerMessage": "Success. Request accepted for processing", "CheckoutRequestID": "ws_CO_26062026010630235792397476", "MerchantRequestID": "6272-4221-9455-9339acb922d828299", "ResponseDescription": "Success. Request accepted for processing"}', NULL, '0792397476', 'Enock Wanyama', 'Pending', NULL, NULL, 'STK push sent to 0792397476', 'ab9eac08-373e-4c8a-a309-0b1fcdd31fac', '2026-06-26 01:06:30.974107+03', '2026-06-26 01:06:30.974107+03');
INSERT INTO public.payments (id, school_id, student_id, student_fee_account_id, amount, prev_paid, total_paid, balance_after, overpaid, payment_method, payment_status, reference, receipt_no, slip_ref, notes, source, merchant_request_id, checkout_request_id, mpesa_receipt_no, mpesa_phone, result_code, result_desc, request_payload, response_payload, callback_payload, guardian_phone, guardian_name, sms_status, sms_message_id, sms_cost, sms_message, recorded_by_id, created_at, updated_at) VALUES ('18ced14b-44d9-4158-a1f5-f196be9abb3b', '71bae9a8-c1d1-4a06-afd8-8f5688d5ca97', 'bf951e2a-1864-42fc-882b-aa25e218bf05', NULL, 1.00, 0.00, 1.00, 0.00, 1.00, 'cash', 'success', NULL, 'RCP-1782425216674', NULL, NULL, 'bursar', NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, '0792397476', 'Enock Wanyama', 'SMS Failed', NULL, NULL, 'Dear Enock Wanyama, your payment of KES 1 for Fernando Dos Santos (Adm: ADM-2026-0001) has been confirmed. Fees fully paid. Thank you. — School Finance Office', 'ab9eac08-373e-4c8a-a309-0b1fcdd31fac', '2026-06-26 01:06:56.682293+03', '2026-06-26 01:06:56.682293+03');
INSERT INTO public.payments (id, school_id, student_id, student_fee_account_id, amount, prev_paid, total_paid, balance_after, overpaid, payment_method, payment_status, reference, receipt_no, slip_ref, notes, source, merchant_request_id, checkout_request_id, mpesa_receipt_no, mpesa_phone, result_code, result_desc, request_payload, response_payload, callback_payload, guardian_phone, guardian_name, sms_status, sms_message_id, sms_cost, sms_message, recorded_by_id, created_at, updated_at) VALUES ('f58fd69c-35a0-48cc-9d19-3bcee86b4116', '71bae9a8-c1d1-4a06-afd8-8f5688d5ca97', 'bf951e2a-1864-42fc-882b-aa25e218bf05', NULL, 2000.00, 0.00, 2000.00, 0.00, 2000.00, 'cash', 'success', NULL, 'RCP-1782425283839', NULL, NULL, 'bursar', NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, '0792397476', 'Enock Wanyama', 'SMS Failed', NULL, NULL, 'Dear Enock Wanyama, your payment of KES 2,000 for Fernando Dos Santos (Adm: ADM-2026-0001) has been confirmed. Fees fully paid. Thank you. — School Finance Office', 'ab9eac08-373e-4c8a-a309-0b1fcdd31fac', '2026-06-26 01:08:03.84344+03', '2026-06-26 01:08:03.84344+03');
INSERT INTO public.payments (id, school_id, student_id, student_fee_account_id, amount, prev_paid, total_paid, balance_after, overpaid, payment_method, payment_status, reference, receipt_no, slip_ref, notes, source, merchant_request_id, checkout_request_id, mpesa_receipt_no, mpesa_phone, result_code, result_desc, request_payload, response_payload, callback_payload, guardian_phone, guardian_name, sms_status, sms_message_id, sms_cost, sms_message, recorded_by_id, created_at, updated_at) VALUES ('f33c326b-bbe6-46e2-9555-afcbbd383553', '71bae9a8-c1d1-4a06-afd8-8f5688d5ca97', 'bf951e2a-1864-42fc-882b-aa25e218bf05', NULL, 2.00, 0.00, 2.00, 0.00, 2.00, 'cash', 'success', NULL, 'RCP-1782425399662', NULL, NULL, 'bursar', NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, '+254792397476', 'Enock Wanyama', 'SMS Failed', NULL, NULL, 'Dear Enock Wanyama, your payment of KES 2 for Fernando Dos Santos (Adm: ADM-2026-0001) has been confirmed. Fees fully paid. Thank you. — School Finance Office', 'ab9eac08-373e-4c8a-a309-0b1fcdd31fac', '2026-06-26 01:09:59.664971+03', '2026-06-26 01:09:59.664971+03');
INSERT INTO public.payments (id, school_id, student_id, student_fee_account_id, amount, prev_paid, total_paid, balance_after, overpaid, payment_method, payment_status, reference, receipt_no, slip_ref, notes, source, merchant_request_id, checkout_request_id, mpesa_receipt_no, mpesa_phone, result_code, result_desc, request_payload, response_payload, callback_payload, guardian_phone, guardian_name, sms_status, sms_message_id, sms_cost, sms_message, recorded_by_id, created_at, updated_at) VALUES ('718cbbbb-a08a-422d-8b0e-858c8c1891da', '71bae9a8-c1d1-4a06-afd8-8f5688d5ca97', 'bf951e2a-1864-42fc-882b-aa25e218bf05', NULL, 1.00, 0.00, 1.00, 0.00, 0.00, 'mpesa', 'success', NULL, 'MPESA-UFQM19375E', NULL, NULL, 'mpesa', '0357-4838-96f0-d0c4da74fb9889229', 'ws_CO_26062026170513479792397476', 'UFQM19375E', 254792397476, 0, 'The service request is processed successfully.', '{"Amount": 1, "PartyA": "254792397476", "PartyB": "174379", "Password": "MTc0Mzc5YmZiMjc5ZjlhYTliZGJjZjE1OGU5N2RkNzFhNDY3Y2QyZTBjODkzMDU5YjEwZjc4ZTZiNzJhZGExZWQyYzkxOTIwMjYwNjI2MTcwNTEy", "Timestamp": "20260626170512", "CallBackURL": "https://riding-silenced-deputy.ngrok-free.dev/daraja/mpesaCallback", "PhoneNumber": "254792397476", "TransactionDesc": "Fernando school fees", "TransactionType": "CustomerPayBillOnline", "AccountReference": "ADM-2026-0001", "BusinessShortCode": "174379"}', '{"ResponseCode": "0", "CustomerMessage": "Success. Request accepted for processing", "CheckoutRequestID": "ws_CO_26062026170513479792397476", "MerchantRequestID": "0357-4838-96f0-d0c4da74fb9889229", "ResponseDescription": "Success. Request accepted for processing"}', '{"Body": {"stkCallback": {"ResultCode": 0, "ResultDesc": "The service request is processed successfully.", "CallbackMetadata": {"Item": [{"Name": "Amount", "Value": 1}, {"Name": "MpesaReceiptNumber", "Value": "UFQM19375E"}, {"Name": "Balance"}, {"Name": "TransactionDate", "Value": 20260626170526}, {"Name": "PhoneNumber", "Value": 254792397476}]}, "CheckoutRequestID": "ws_CO_26062026170513479792397476", "MerchantRequestID": "0357-4838-96f0-d0c4da74fb9889229"}}}', '0792397476', 'Enock Wanyama', 'Success', 'ATXid_6b9a801c36512917e0ed4eb936759875', 'KES 0.8000', 'Dear Enock Wanyama, your payment of KES 1 for Fernando Dos Santos (Adm: ADM-2026-0001) has been confirmed. Fees fully paid. Thank you. — School Finance Office', 'ab9eac08-373e-4c8a-a309-0b1fcdd31fac', '2026-06-26 17:05:13.96757+03', '2026-06-26 17:05:32.821+03');





-- Data for permissions
INSERT INTO public.permissions (id, module, action, description) VALUES ('a9c576cf-a6b7-4c09-92a0-3563dd0e3a26', 'dashboard', 'read', 'View dashboard');
INSERT INTO public.permissions (id, module, action, description) VALUES ('65018a8d-2be8-4a0f-aac7-612dc3c6cc66', 'students', 'read', 'View students');
INSERT INTO public.permissions (id, module, action, description) VALUES ('28ab1791-5780-468d-8be0-f9e5fe9199bc', 'students', 'create', 'Create students');
INSERT INTO public.permissions (id, module, action, description) VALUES ('72ac0c33-850c-4ee8-8aa3-c41d7233d916', 'students', 'update', 'Update students');
INSERT INTO public.permissions (id, module, action, description) VALUES ('41d852a4-b0d3-4bc3-9b6d-6be5de96dd96', 'students', 'delete', 'Delete students');
INSERT INTO public.permissions (id, module, action, description) VALUES ('24500461-9aab-4911-bf99-4dadc14a1496', 'guardians', 'read', 'View guardians');
INSERT INTO public.permissions (id, module, action, description) VALUES ('5fd48e0a-ac20-4b16-b995-26ff77b9b935', 'guardians', 'create', 'Create guardians');
INSERT INTO public.permissions (id, module, action, description) VALUES ('e85180dd-c169-48df-975c-6c405fa661d4', 'guardians', 'update', 'Update guardians');
INSERT INTO public.permissions (id, module, action, description) VALUES ('f851fac3-7086-44d2-9507-ab7708f8a2d4', 'fees', 'read', 'View fee structures');
INSERT INTO public.permissions (id, module, action, description) VALUES ('f0cc635a-c6da-4025-862a-3908f26f3d08', 'fees', 'create', 'Create fee structures');
INSERT INTO public.permissions (id, module, action, description) VALUES ('98ae8f05-3966-4368-bf79-bb364085c0cd', 'fees', 'update', 'Update fee structures');
INSERT INTO public.permissions (id, module, action, description) VALUES ('13ff2f54-6906-43ab-a5d8-8ac2830d6777', 'payments', 'read', 'View payments');
INSERT INTO public.permissions (id, module, action, description) VALUES ('489b1df4-b5e3-43b3-9fad-297c64052a40', 'payments', 'create', 'Record payments');
INSERT INTO public.permissions (id, module, action, description) VALUES ('6b0dbd2e-924e-4ca3-bd55-9139582f5549', 'payments', 'refund', 'Process refunds');
INSERT INTO public.permissions (id, module, action, description) VALUES ('7a7d7229-de5a-423d-86d9-417d362849f6', 'reports', 'read', 'View reports');
INSERT INTO public.permissions (id, module, action, description) VALUES ('9b1d5859-2f21-4996-bfa6-48152f5e7037', 'reports', 'export', 'Export reports');
INSERT INTO public.permissions (id, module, action, description) VALUES ('6f482796-aac7-4db1-bf5c-b36ae6231e89', 'communications', 'read', 'View communications');
INSERT INTO public.permissions (id, module, action, description) VALUES ('062df7e7-0198-41d9-b160-398383f166bb', 'communications', 'send', 'Send SMS/email');
INSERT INTO public.permissions (id, module, action, description) VALUES ('b122a291-207f-4386-a699-576de8f3d77c', 'users', 'read', 'View users');
INSERT INTO public.permissions (id, module, action, description) VALUES ('7bd5bf43-7a76-4177-9e27-e4aeabd56366', 'users', 'create', 'Create users');
INSERT INTO public.permissions (id, module, action, description) VALUES ('b57d7c62-faf8-4331-a1b0-68bd7c867edd', 'users', 'update', 'Update users');
INSERT INTO public.permissions (id, module, action, description) VALUES ('463dfeac-5d5e-4918-8e0e-240c5c1ddb1d', 'settings', 'read', 'View settings');
INSERT INTO public.permissions (id, module, action, description) VALUES ('b18455f0-9f10-4f49-aca9-27d90e2fa792', 'settings', 'update', 'Update settings');
INSERT INTO public.permissions (id, module, action, description) VALUES ('83cb399e-df82-451b-9197-889da0d9299a', 'audit', 'read', 'View audit logs');




-- Data for role_permissions
INSERT INTO public.role_permissions (role_id, permission_id) VALUES ('d46a03eb-1a45-4468-838b-7d5bb9e03b27', 'a9c576cf-a6b7-4c09-92a0-3563dd0e3a26');
INSERT INTO public.role_permissions (role_id, permission_id) VALUES ('d46a03eb-1a45-4468-838b-7d5bb9e03b27', '65018a8d-2be8-4a0f-aac7-612dc3c6cc66');
INSERT INTO public.role_permissions (role_id, permission_id) VALUES ('d46a03eb-1a45-4468-838b-7d5bb9e03b27', '28ab1791-5780-468d-8be0-f9e5fe9199bc');
INSERT INTO public.role_permissions (role_id, permission_id) VALUES ('d46a03eb-1a45-4468-838b-7d5bb9e03b27', '72ac0c33-850c-4ee8-8aa3-c41d7233d916');
INSERT INTO public.role_permissions (role_id, permission_id) VALUES ('d46a03eb-1a45-4468-838b-7d5bb9e03b27', '41d852a4-b0d3-4bc3-9b6d-6be5de96dd96');
INSERT INTO public.role_permissions (role_id, permission_id) VALUES ('d46a03eb-1a45-4468-838b-7d5bb9e03b27', '24500461-9aab-4911-bf99-4dadc14a1496');
INSERT INTO public.role_permissions (role_id, permission_id) VALUES ('d46a03eb-1a45-4468-838b-7d5bb9e03b27', '5fd48e0a-ac20-4b16-b995-26ff77b9b935');
INSERT INTO public.role_permissions (role_id, permission_id) VALUES ('d46a03eb-1a45-4468-838b-7d5bb9e03b27', 'e85180dd-c169-48df-975c-6c405fa661d4');
INSERT INTO public.role_permissions (role_id, permission_id) VALUES ('d46a03eb-1a45-4468-838b-7d5bb9e03b27', 'f851fac3-7086-44d2-9507-ab7708f8a2d4');
INSERT INTO public.role_permissions (role_id, permission_id) VALUES ('d46a03eb-1a45-4468-838b-7d5bb9e03b27', 'f0cc635a-c6da-4025-862a-3908f26f3d08');
INSERT INTO public.role_permissions (role_id, permission_id) VALUES ('d46a03eb-1a45-4468-838b-7d5bb9e03b27', '98ae8f05-3966-4368-bf79-bb364085c0cd');
INSERT INTO public.role_permissions (role_id, permission_id) VALUES ('d46a03eb-1a45-4468-838b-7d5bb9e03b27', '13ff2f54-6906-43ab-a5d8-8ac2830d6777');
INSERT INTO public.role_permissions (role_id, permission_id) VALUES ('d46a03eb-1a45-4468-838b-7d5bb9e03b27', '489b1df4-b5e3-43b3-9fad-297c64052a40');
INSERT INTO public.role_permissions (role_id, permission_id) VALUES ('d46a03eb-1a45-4468-838b-7d5bb9e03b27', '6b0dbd2e-924e-4ca3-bd55-9139582f5549');
INSERT INTO public.role_permissions (role_id, permission_id) VALUES ('d46a03eb-1a45-4468-838b-7d5bb9e03b27', '7a7d7229-de5a-423d-86d9-417d362849f6');
INSERT INTO public.role_permissions (role_id, permission_id) VALUES ('d46a03eb-1a45-4468-838b-7d5bb9e03b27', '9b1d5859-2f21-4996-bfa6-48152f5e7037');
INSERT INTO public.role_permissions (role_id, permission_id) VALUES ('d46a03eb-1a45-4468-838b-7d5bb9e03b27', '6f482796-aac7-4db1-bf5c-b36ae6231e89');
INSERT INTO public.role_permissions (role_id, permission_id) VALUES ('d46a03eb-1a45-4468-838b-7d5bb9e03b27', '062df7e7-0198-41d9-b160-398383f166bb');
INSERT INTO public.role_permissions (role_id, permission_id) VALUES ('d46a03eb-1a45-4468-838b-7d5bb9e03b27', 'b122a291-207f-4386-a699-576de8f3d77c');
INSERT INTO public.role_permissions (role_id, permission_id) VALUES ('d46a03eb-1a45-4468-838b-7d5bb9e03b27', '7bd5bf43-7a76-4177-9e27-e4aeabd56366');
INSERT INTO public.role_permissions (role_id, permission_id) VALUES ('d46a03eb-1a45-4468-838b-7d5bb9e03b27', 'b57d7c62-faf8-4331-a1b0-68bd7c867edd');
INSERT INTO public.role_permissions (role_id, permission_id) VALUES ('d46a03eb-1a45-4468-838b-7d5bb9e03b27', '463dfeac-5d5e-4918-8e0e-240c5c1ddb1d');
INSERT INTO public.role_permissions (role_id, permission_id) VALUES ('d46a03eb-1a45-4468-838b-7d5bb9e03b27', 'b18455f0-9f10-4f49-aca9-27d90e2fa792');
INSERT INTO public.role_permissions (role_id, permission_id) VALUES ('d46a03eb-1a45-4468-838b-7d5bb9e03b27', '83cb399e-df82-451b-9197-889da0d9299a');
INSERT INTO public.role_permissions (role_id, permission_id) VALUES ('cb5d685f-74df-458d-879f-8c9aadd4c2d4', 'a9c576cf-a6b7-4c09-92a0-3563dd0e3a26');
INSERT INTO public.role_permissions (role_id, permission_id) VALUES ('cb5d685f-74df-458d-879f-8c9aadd4c2d4', '65018a8d-2be8-4a0f-aac7-612dc3c6cc66');
INSERT INTO public.role_permissions (role_id, permission_id) VALUES ('cb5d685f-74df-458d-879f-8c9aadd4c2d4', '28ab1791-5780-468d-8be0-f9e5fe9199bc');
INSERT INTO public.role_permissions (role_id, permission_id) VALUES ('cb5d685f-74df-458d-879f-8c9aadd4c2d4', '72ac0c33-850c-4ee8-8aa3-c41d7233d916');
INSERT INTO public.role_permissions (role_id, permission_id) VALUES ('cb5d685f-74df-458d-879f-8c9aadd4c2d4', '24500461-9aab-4911-bf99-4dadc14a1496');
INSERT INTO public.role_permissions (role_id, permission_id) VALUES ('cb5d685f-74df-458d-879f-8c9aadd4c2d4', '5fd48e0a-ac20-4b16-b995-26ff77b9b935');
INSERT INTO public.role_permissions (role_id, permission_id) VALUES ('cb5d685f-74df-458d-879f-8c9aadd4c2d4', 'e85180dd-c169-48df-975c-6c405fa661d4');
INSERT INTO public.role_permissions (role_id, permission_id) VALUES ('cb5d685f-74df-458d-879f-8c9aadd4c2d4', 'f851fac3-7086-44d2-9507-ab7708f8a2d4');
INSERT INTO public.role_permissions (role_id, permission_id) VALUES ('cb5d685f-74df-458d-879f-8c9aadd4c2d4', 'f0cc635a-c6da-4025-862a-3908f26f3d08');
INSERT INTO public.role_permissions (role_id, permission_id) VALUES ('cb5d685f-74df-458d-879f-8c9aadd4c2d4', '98ae8f05-3966-4368-bf79-bb364085c0cd');
INSERT INTO public.role_permissions (role_id, permission_id) VALUES ('cb5d685f-74df-458d-879f-8c9aadd4c2d4', '13ff2f54-6906-43ab-a5d8-8ac2830d6777');
INSERT INTO public.role_permissions (role_id, permission_id) VALUES ('cb5d685f-74df-458d-879f-8c9aadd4c2d4', '7a7d7229-de5a-423d-86d9-417d362849f6');
INSERT INTO public.role_permissions (role_id, permission_id) VALUES ('cb5d685f-74df-458d-879f-8c9aadd4c2d4', '6f482796-aac7-4db1-bf5c-b36ae6231e89');
INSERT INTO public.role_permissions (role_id, permission_id) VALUES ('cb5d685f-74df-458d-879f-8c9aadd4c2d4', '062df7e7-0198-41d9-b160-398383f166bb');
INSERT INTO public.role_permissions (role_id, permission_id) VALUES ('cb5d685f-74df-458d-879f-8c9aadd4c2d4', 'b122a291-207f-4386-a699-576de8f3d77c');
INSERT INTO public.role_permissions (role_id, permission_id) VALUES ('cb5d685f-74df-458d-879f-8c9aadd4c2d4', '463dfeac-5d5e-4918-8e0e-240c5c1ddb1d');
INSERT INTO public.role_permissions (role_id, permission_id) VALUES ('cb5d685f-74df-458d-879f-8c9aadd4c2d4', 'b18455f0-9f10-4f49-aca9-27d90e2fa792');
INSERT INTO public.role_permissions (role_id, permission_id) VALUES ('cb5d685f-74df-458d-879f-8c9aadd4c2d4', '83cb399e-df82-451b-9197-889da0d9299a');
INSERT INTO public.role_permissions (role_id, permission_id) VALUES ('e1c2c391-3f63-48cf-ace9-a8c0a41ca3e6', 'a9c576cf-a6b7-4c09-92a0-3563dd0e3a26');
INSERT INTO public.role_permissions (role_id, permission_id) VALUES ('e1c2c391-3f63-48cf-ace9-a8c0a41ca3e6', '65018a8d-2be8-4a0f-aac7-612dc3c6cc66');
INSERT INTO public.role_permissions (role_id, permission_id) VALUES ('e1c2c391-3f63-48cf-ace9-a8c0a41ca3e6', '24500461-9aab-4911-bf99-4dadc14a1496');
INSERT INTO public.role_permissions (role_id, permission_id) VALUES ('e1c2c391-3f63-48cf-ace9-a8c0a41ca3e6', 'f851fac3-7086-44d2-9507-ab7708f8a2d4');
INSERT INTO public.role_permissions (role_id, permission_id) VALUES ('e1c2c391-3f63-48cf-ace9-a8c0a41ca3e6', 'f0cc635a-c6da-4025-862a-3908f26f3d08');
INSERT INTO public.role_permissions (role_id, permission_id) VALUES ('e1c2c391-3f63-48cf-ace9-a8c0a41ca3e6', '98ae8f05-3966-4368-bf79-bb364085c0cd');
INSERT INTO public.role_permissions (role_id, permission_id) VALUES ('e1c2c391-3f63-48cf-ace9-a8c0a41ca3e6', '13ff2f54-6906-43ab-a5d8-8ac2830d6777');
INSERT INTO public.role_permissions (role_id, permission_id) VALUES ('e1c2c391-3f63-48cf-ace9-a8c0a41ca3e6', '489b1df4-b5e3-43b3-9fad-297c64052a40');
INSERT INTO public.role_permissions (role_id, permission_id) VALUES ('e1c2c391-3f63-48cf-ace9-a8c0a41ca3e6', '7a7d7229-de5a-423d-86d9-417d362849f6');
INSERT INTO public.role_permissions (role_id, permission_id) VALUES ('e1c2c391-3f63-48cf-ace9-a8c0a41ca3e6', '9b1d5859-2f21-4996-bfa6-48152f5e7037');
INSERT INTO public.role_permissions (role_id, permission_id) VALUES ('e1c2c391-3f63-48cf-ace9-a8c0a41ca3e6', '6f482796-aac7-4db1-bf5c-b36ae6231e89');
INSERT INTO public.role_permissions (role_id, permission_id) VALUES ('e1c2c391-3f63-48cf-ace9-a8c0a41ca3e6', '062df7e7-0198-41d9-b160-398383f166bb');
INSERT INTO public.role_permissions (role_id, permission_id) VALUES ('3ab029d3-4558-47e0-b865-898aae5664e8', 'a9c576cf-a6b7-4c09-92a0-3563dd0e3a26');
INSERT INTO public.role_permissions (role_id, permission_id) VALUES ('3ab029d3-4558-47e0-b865-898aae5664e8', '65018a8d-2be8-4a0f-aac7-612dc3c6cc66');
INSERT INTO public.role_permissions (role_id, permission_id) VALUES ('3ab029d3-4558-47e0-b865-898aae5664e8', '13ff2f54-6906-43ab-a5d8-8ac2830d6777');
INSERT INTO public.role_permissions (role_id, permission_id) VALUES ('3ab029d3-4558-47e0-b865-898aae5664e8', '489b1df4-b5e3-43b3-9fad-297c64052a40');
INSERT INTO public.role_permissions (role_id, permission_id) VALUES ('3ab029d3-4558-47e0-b865-898aae5664e8', '7a7d7229-de5a-423d-86d9-417d362849f6');
INSERT INTO public.role_permissions (role_id, permission_id) VALUES ('3ab029d3-4558-47e0-b865-898aae5664e8', '9b1d5859-2f21-4996-bfa6-48152f5e7037');
INSERT INTO public.role_permissions (role_id, permission_id) VALUES ('eff4c6d4-b47b-4780-ae70-23bec72edef3', 'a9c576cf-a6b7-4c09-92a0-3563dd0e3a26');
INSERT INTO public.role_permissions (role_id, permission_id) VALUES ('eff4c6d4-b47b-4780-ae70-23bec72edef3', '65018a8d-2be8-4a0f-aac7-612dc3c6cc66');
INSERT INTO public.role_permissions (role_id, permission_id) VALUES ('eff4c6d4-b47b-4780-ae70-23bec72edef3', '24500461-9aab-4911-bf99-4dadc14a1496');
INSERT INTO public.role_permissions (role_id, permission_id) VALUES ('eff4c6d4-b47b-4780-ae70-23bec72edef3', '7a7d7229-de5a-423d-86d9-417d362849f6');
INSERT INTO public.role_permissions (role_id, permission_id) VALUES ('4e2fec21-69ae-4ec5-98ab-7fe4343ce0c5', 'a9c576cf-a6b7-4c09-92a0-3563dd0e3a26');
INSERT INTO public.role_permissions (role_id, permission_id) VALUES ('4e2fec21-69ae-4ec5-98ab-7fe4343ce0c5', '65018a8d-2be8-4a0f-aac7-612dc3c6cc66');





-- Data for roles
INSERT INTO public.roles (id, school_id, name, slug, description, is_system, created_at) VALUES ('d46a03eb-1a45-4468-838b-7d5bb9e03b27', '71bae9a8-c1d1-4a06-afd8-8f5688d5ca97', 'Super Admin', 'super_admin', 'Full system access', TRUE, '2026-06-26 00:13:54.631484+03');
INSERT INTO public.roles (id, school_id, name, slug, description, is_system, created_at) VALUES ('cb5d685f-74df-458d-879f-8c9aadd4c2d4', '71bae9a8-c1d1-4a06-afd8-8f5688d5ca97', 'School Administrator', 'admin', 'Manage school operations', TRUE, '2026-06-26 00:13:54.639824+03');
INSERT INTO public.roles (id, school_id, name, slug, description, is_system, created_at) VALUES ('e1c2c391-3f63-48cf-ace9-a8c0a41ca3e6', '71bae9a8-c1d1-4a06-afd8-8f5688d5ca97', 'Finance Officer', 'finance', 'Manage fees and payments', TRUE, '2026-06-26 00:13:54.644397+03');
INSERT INTO public.roles (id, school_id, name, slug, description, is_system, created_at) VALUES ('3ab029d3-4558-47e0-b865-898aae5664e8', '71bae9a8-c1d1-4a06-afd8-8f5688d5ca97', 'Accountant', 'accountant', 'Financial reporting and reconciliation', TRUE, '2026-06-26 00:13:54.649757+03');
INSERT INTO public.roles (id, school_id, name, slug, description, is_system, created_at) VALUES ('eff4c6d4-b47b-4780-ae70-23bec72edef3', '71bae9a8-c1d1-4a06-afd8-8f5688d5ca97', 'Principal', 'principal', 'School oversight and reports', TRUE, '2026-06-26 00:13:54.653896+03');
INSERT INTO public.roles (id, school_id, name, slug, description, is_system, created_at) VALUES ('4e2fec21-69ae-4ec5-98ab-7fe4343ce0c5', '71bae9a8-c1d1-4a06-afd8-8f5688d5ca97', 'Teacher', 'teacher', 'View student information', TRUE, '2026-06-26 00:13:54.657266+03');





-- Data for schools
INSERT INTO public.schools (id, name, slug, logo_url, paybill_number, settings, created_at, updated_at) VALUES ('71bae9a8-c1d1-4a06-afd8-8f5688d5ca97', 'Eldo Valley School', 'demo-school', NULL, 123456, '{"admissionYear": 2026, "admissionPrefix": "ADM"}', '2026-06-26 00:13:54.619199+03', '2026-06-26 12:18:38.534+03');





-- Data for sms_broadcasts
INSERT INTO public.sms_broadcasts (id, school_id, message, target, success_count, fail_count, sent_by_id, created_at) VALUES ('528dbf30-6111-4953-81c6-0ecf40233521', '71bae9a8-c1d1-4a06-afd8-8f5688d5ca97', 'Hello parents', 'all', 0, 1, 'e86111fc-8521-47e1-b5ce-ae8ffeeb1411', '2026-06-26 11:57:09.215972+03');
INSERT INTO public.sms_broadcasts (id, school_id, message, target, success_count, fail_count, sent_by_id, created_at) VALUES ('24cd8052-d9ed-46af-bbd5-1c5f16d720bb', '71bae9a8-c1d1-4a06-afd8-8f5688d5ca97', 'The school is about to open', 'all', 1, 0, 'ab9eac08-373e-4c8a-a309-0b1fcdd31fac', '2026-06-26 21:35:08.427239+03');





-- Data for sms_messages
INSERT INTO public.sms_messages (id, school_id, phone, message, template_id, status, message_id, cost, student_id, payment_id, sent_by_id, created_at) VALUES ('ce2f1565-66aa-4e1f-b1a5-ef22df2a977d', '71bae9a8-c1d1-4a06-afd8-8f5688d5ca97', '0792397476', 'Dear Enock Wanyama, your payment of KES 1 for Fernando Dos Santos (Adm: ADM-2026-0001) has been confirmed. Fees fully paid. Thank you. — School Finance Office', NULL, 'SMS Failed', NULL, NULL, 'bf951e2a-1864-42fc-882b-aa25e218bf05', '18ced14b-44d9-4158-a1f5-f196be9abb3b', 'ab9eac08-373e-4c8a-a309-0b1fcdd31fac', '2026-06-26 01:06:56.701737+03');
INSERT INTO public.sms_messages (id, school_id, phone, message, template_id, status, message_id, cost, student_id, payment_id, sent_by_id, created_at) VALUES ('ddb2f17d-1e6a-4f02-ae75-7bca2d8dd949', '71bae9a8-c1d1-4a06-afd8-8f5688d5ca97', '0792397476', 'Dear Enock Wanyama, your payment of KES 2,000 for Fernando Dos Santos (Adm: ADM-2026-0001) has been confirmed. Fees fully paid. Thank you. — School Finance Office', NULL, 'SMS Failed', NULL, NULL, 'bf951e2a-1864-42fc-882b-aa25e218bf05', 'f58fd69c-35a0-48cc-9d19-3bcee86b4116', 'ab9eac08-373e-4c8a-a309-0b1fcdd31fac', '2026-06-26 01:08:03.868979+03');
INSERT INTO public.sms_messages (id, school_id, phone, message, template_id, status, message_id, cost, student_id, payment_id, sent_by_id, created_at) VALUES ('7d37b9e8-cd39-4b51-bf19-3ac55a74b6fe', '71bae9a8-c1d1-4a06-afd8-8f5688d5ca97', '+254792397476', 'Dear Enock Wanyama, your payment of KES 2 for Fernando Dos Santos (Adm: ADM-2026-0001) has been confirmed. Fees fully paid. Thank you. — School Finance Office', NULL, 'SMS Failed', NULL, NULL, 'bf951e2a-1864-42fc-882b-aa25e218bf05', 'f33c326b-bbe6-46e2-9555-afcbbd383553', 'ab9eac08-373e-4c8a-a309-0b1fcdd31fac', '2026-06-26 01:09:59.691878+03');
INSERT INTO public.sms_messages (id, school_id, phone, message, template_id, status, message_id, cost, student_id, payment_id, sent_by_id, created_at) VALUES ('910b72a3-b2d8-4897-9351-cb4b444d710d', '71bae9a8-c1d1-4a06-afd8-8f5688d5ca97', '+254747397476', 'Hello parent', NULL, 'Failed', NULL, NULL, NULL, NULL, 'e86111fc-8521-47e1-b5ce-ae8ffeeb1411', '2026-06-26 11:57:32.982068+03');
INSERT INTO public.sms_messages (id, school_id, phone, message, template_id, status, message_id, cost, student_id, payment_id, sent_by_id, created_at) VALUES ('04efd162-aa2f-468e-b40e-e96bda334737', '71bae9a8-c1d1-4a06-afd8-8f5688d5ca97', '0792397476', 'Hello', NULL, 'Failed', NULL, NULL, NULL, NULL, 'ab9eac08-373e-4c8a-a309-0b1fcdd31fac', '2026-06-26 12:16:55.177148+03');
INSERT INTO public.sms_messages (id, school_id, phone, message, template_id, status, message_id, cost, student_id, payment_id, sent_by_id, created_at) VALUES ('69eb898f-292d-4e43-b927-f2c5d63c9b79', '71bae9a8-c1d1-4a06-afd8-8f5688d5ca97', '+254747397476', 'hello', NULL, 'Failed', NULL, NULL, NULL, NULL, 'ab9eac08-373e-4c8a-a309-0b1fcdd31fac', '2026-06-26 15:22:33.108669+03');
INSERT INTO public.sms_messages (id, school_id, phone, message, template_id, status, message_id, cost, student_id, payment_id, sent_by_id, created_at) VALUES ('84fcf397-7aad-4fba-a084-2a222531a1a3', '71bae9a8-c1d1-4a06-afd8-8f5688d5ca97', '0792397476', 'Hi', NULL, 'Success', 'ATXid_f061ff7b8b7797bb63559c7de6112a31', 'KES 0.8000', NULL, NULL, 'ab9eac08-373e-4c8a-a309-0b1fcdd31fac', '2026-06-26 17:03:47.544141+03');
INSERT INTO public.sms_messages (id, school_id, phone, message, template_id, status, message_id, cost, student_id, payment_id, sent_by_id, created_at) VALUES ('337d315d-7c9b-47e8-9941-9e551f3595db', '71bae9a8-c1d1-4a06-afd8-8f5688d5ca97', '0792397476', 'Dear Enock Wanyama, your payment of KES 1 for Fernando Dos Santos (Adm: ADM-2026-0001) has been confirmed. Fees fully paid. Thank you. — School Finance Office', NULL, 'Success', 'ATXid_6b9a801c36512917e0ed4eb936759875', 'KES 0.8000', 'bf951e2a-1864-42fc-882b-aa25e218bf05', '718cbbbb-a08a-422d-8b0e-858c8c1891da', NULL, '2026-06-26 17:05:33.777313+03');





-- Data for sms_templates
INSERT INTO public.sms_templates (id, school_id, name, slug, body, is_active, created_at) VALUES ('936f033c-afd3-430d-b2bb-8c8d919ab2b5', '71bae9a8-c1d1-4a06-afd8-8f5688d5ca97', 'Payment Receipt', 'payment_receipt', 'Dear {{parent_name}}, your payment of KES {{amount}} for {{student_name}} (Adm: {{admission_no}}) has been confirmed. Balance: KES {{balance}}.', TRUE, '2026-06-26 00:13:55.157279+03');
INSERT INTO public.sms_templates (id, school_id, name, slug, body, is_active, created_at) VALUES ('3a73290b-7fd0-4f62-89c3-54832dc8f74f', '71bae9a8-c1d1-4a06-afd8-8f5688d5ca97', 'Fee Reminder', 'fee_reminder', 'Dear {{parent_name}}, this is a reminder that {{student_name}} has an outstanding balance of KES {{balance}}. Please pay via Paybill {{paybill}} Account {{admission_no}}.', TRUE, '2026-06-26 00:13:55.157279+03');





-- Data for streams
INSERT INTO public.streams (id, class_id, name, created_at) VALUES ('37ab5a13-8e05-4a95-b9b9-4b42d2988f30', 'ef38a07b-b3ed-42d5-9c2e-9083b9651067', 'East', '2026-06-26 00:13:55.111752+03');
INSERT INTO public.streams (id, class_id, name, created_at) VALUES ('12d170d0-7806-43d1-b82f-94e5928c5b08', 'ef38a07b-b3ed-42d5-9c2e-9083b9651067', 'West', '2026-06-26 00:13:55.111752+03');
INSERT INTO public.streams (id, class_id, name, created_at) VALUES ('11af6a56-2315-493b-9778-bc836dfa69fe', 'a7187be2-d819-438a-863e-a8f774cba2f8', 'East', '2026-06-26 00:13:55.115993+03');
INSERT INTO public.streams (id, class_id, name, created_at) VALUES ('e814d5d1-84a1-45a8-8677-a357a97ed096', 'a7187be2-d819-438a-863e-a8f774cba2f8', 'West', '2026-06-26 00:13:55.115993+03');
INSERT INTO public.streams (id, class_id, name, created_at) VALUES ('4f5e50ac-1a06-4f3e-a051-1f438a89f671', 'aa71cd24-8339-4cce-96af-c48b00d26a3f', 'East', '2026-06-26 00:13:55.118344+03');
INSERT INTO public.streams (id, class_id, name, created_at) VALUES ('f16c0c83-e911-4367-98db-0801070d9e86', 'aa71cd24-8339-4cce-96af-c48b00d26a3f', 'West', '2026-06-26 00:13:55.118344+03');
INSERT INTO public.streams (id, class_id, name, created_at) VALUES ('a223e7df-4954-4662-9b9e-93e71bed78a6', 'd785783b-b673-4c19-a03e-dacc1305f777', 'East', '2026-06-26 00:13:55.12051+03');
INSERT INTO public.streams (id, class_id, name, created_at) VALUES ('fcd4e877-1bcb-4492-9c52-62f4c36c1c15', 'd785783b-b673-4c19-a03e-dacc1305f777', 'West', '2026-06-26 00:13:55.12051+03');




-- Data for student_fee_accounts
INSERT INTO public.student_fee_accounts (id, school_id, student_id, fee_structure_id, academic_year_id, term_id, expected_amount, discount_amount, scholarship_amount, paid_amount, balance, status, created_at, updated_at) VALUES ('0bfadc1c-627d-4a75-b8df-722801fb2d9f', '71bae9a8-c1d1-4a06-afd8-8f5688d5ca97', 'bf951e2a-1864-42fc-882b-aa25e218bf05', '5d82d71c-4f5f-4609-9188-6ad3059d32e6', 'fa4d44e7-9898-4b30-aeb7-40169d88a458', '1ee0830c-1a31-4132-805e-758e91412e98', 22500.00, 0.00, 0.00, 0.00, 22500.00, 'active', '2026-06-28 20:04:20.232557+03', '2026-06-28 20:04:20.232557+03');





-- Data for student_guardians
INSERT INTO public.student_guardians (id, student_id, guardian_id, relationship, is_primary, receives_sms, created_at) VALUES ('34481b3d-a006-431d-9d8a-b4b9ccb71dee', 'bf951e2a-1864-42fc-882b-aa25e218bf05', '041d15de-7fe4-4e41-abb3-0035b5a7349c', 'father', TRUE, TRUE, '2026-06-26 00:59:22.89084+03');





-- Data for students
INSERT INTO public.students (id, school_id, admission_no, first_name, last_name, gender, date_of_birth, photo_url, class_id, stream_id, status, enrolled_at, graduated_at, transfer_details, notes, created_at, updated_at) VALUES ('bf951e2a-1864-42fc-882b-aa25e218bf05', '71bae9a8-c1d1-4a06-afd8-8f5688d5ca97', 'ADM-2026-0001', 'Fernando', 'Dos Santos', 'male', '2013-06-04', NULL, 'ef38a07b-b3ed-42d5-9c2e-9083b9651067', '37ab5a13-8e05-4a95-b9b9-4b42d2988f30', 'active', '2026-06-25', NULL, NULL, NULL, '2026-06-26 00:34:21.60114+03', '2026-06-26 00:34:21.60114+03');





-- Data for terms
INSERT INTO public.terms (id, school_id, academic_year_id, name, term_number, start_date, end_date, is_current, created_at) VALUES ('1ee0830c-1a31-4132-805e-758e91412e98', '71bae9a8-c1d1-4a06-afd8-8f5688d5ca97', 'fa4d44e7-9898-4b30-aeb7-40169d88a458', 'Term 1', 1, '2026-01-01', '2026-04-30', TRUE, '2026-06-26 00:13:55.124791+03');
INSERT INTO public.terms (id, school_id, academic_year_id, name, term_number, start_date, end_date, is_current, created_at) VALUES ('6e2b209c-5f56-4b9b-8e8f-7b33598b4a08', '71bae9a8-c1d1-4a06-afd8-8f5688d5ca97', 'fa4d44e7-9898-4b30-aeb7-40169d88a458', 'Term 2', 2, '2026-05-01', '2026-08-31', FALSE, '2026-06-26 00:13:55.124791+03');
INSERT INTO public.terms (id, school_id, academic_year_id, name, term_number, start_date, end_date, is_current, created_at) VALUES ('3f48af3c-3c48-4b09-bb3b-815e60706181', '71bae9a8-c1d1-4a06-afd8-8f5688d5ca97', 'fa4d44e7-9898-4b30-aeb7-40169d88a458', 'Term 3', 3, '2026-09-01', '2026-12-31', FALSE, '2026-06-26 00:13:55.124791+03');





-- Data for users
INSERT INTO public.users (id, school_id, role_id, email, password_hash, name, phone, avatar_url, status, mfa_enabled, last_login_at, created_at, updated_at) VALUES ('e86111fc-8521-47e1-b5ce-ae8ffeeb1411', '71bae9a8-c1d1-4a06-afd8-8f5688d5ca97', 'e1c2c391-3f63-48cf-ace9-a8c0a41ca3e6', 'bursar@school.local', '$2a$12$3qsnqy5IfWfzkE1pN29ve.yaTTTjePAdoNdgUvKlDPHYat04FQEb.', 'School Bursar', NULL, NULL, 'active', FALSE, '2026-06-26 11:54:43.343+03', '2026-06-26 11:53:34.802321+03', '2026-06-26 11:53:34.802321+03');
INSERT INTO public.users (id, school_id, role_id, email, password_hash, name, phone, avatar_url, status, mfa_enabled, last_login_at, created_at, updated_at) VALUES ('ab9eac08-373e-4c8a-a309-0b1fcdd31fac', '71bae9a8-c1d1-4a06-afd8-8f5688d5ca97', 'd46a03eb-1a45-4468-838b-7d5bb9e03b27', 'admin@school.local', '$2a$12$8Sk01..pEWHpsgiWRgoRme8axsEe80bPtmS3F.kJJDU2ATfS0j4Fe', 'System Administrator', NULL, NULL, 'active', FALSE, '2026-06-30 11:41:30.133+03', '2026-06-26 00:13:55.08913+03', '2026-06-26 00:13:55.08913+03');





ALTER TABLE ONLY public.academic_years
    ADD CONSTRAINT academic_years_pkey PRIMARY KEY (id);




ALTER TABLE ONLY public.audit_logs
    ADD CONSTRAINT audit_logs_pkey PRIMARY KEY (id);




ALTER TABLE ONLY public.classes
    ADD CONSTRAINT classes_pkey PRIMARY KEY (id);




ALTER TABLE ONLY public.fee_items
    ADD CONSTRAINT fee_items_pkey PRIMARY KEY (id);




ALTER TABLE ONLY public.fee_structure_lines
    ADD CONSTRAINT fee_structure_lines_pkey PRIMARY KEY (id);




ALTER TABLE ONLY public.fee_structures
    ADD CONSTRAINT fee_structures_pkey PRIMARY KEY (id);




ALTER TABLE ONLY public.guardian_portal_tokens
    ADD CONSTRAINT guardian_portal_tokens_pkey PRIMARY KEY (id);




ALTER TABLE ONLY public.guardian_portal_tokens
    ADD CONSTRAINT guardian_portal_tokens_token_unique UNIQUE (token);




ALTER TABLE ONLY public.guardians
    ADD CONSTRAINT guardians_pkey PRIMARY KEY (id);




ALTER TABLE ONLY public.payments
    ADD CONSTRAINT payments_pkey PRIMARY KEY (id);




ALTER TABLE ONLY public.permissions
    ADD CONSTRAINT permissions_pkey PRIMARY KEY (id);




ALTER TABLE ONLY public.roles
    ADD CONSTRAINT roles_pkey PRIMARY KEY (id);




ALTER TABLE ONLY public.schools
    ADD CONSTRAINT schools_pkey PRIMARY KEY (id);




ALTER TABLE ONLY public.schools
    ADD CONSTRAINT schools_slug_unique UNIQUE (slug);



ALTER TABLE ONLY public.sms_broadcasts
    ADD CONSTRAINT sms_broadcasts_pkey PRIMARY KEY (id);



ALTER TABLE ONLY public.sms_messages
    ADD CONSTRAINT sms_messages_pkey PRIMARY KEY (id);




ALTER TABLE ONLY public.sms_templates
    ADD CONSTRAINT sms_templates_pkey PRIMARY KEY (id);




ALTER TABLE ONLY public.streams
    ADD CONSTRAINT streams_pkey PRIMARY KEY (id);




ALTER TABLE ONLY public.student_fee_accounts
    ADD CONSTRAINT student_fee_accounts_pkey PRIMARY KEY (id);




ALTER TABLE ONLY public.student_guardians
    ADD CONSTRAINT student_guardians_pkey PRIMARY KEY (id);




ALTER TABLE ONLY public.students
    ADD CONSTRAINT students_pkey PRIMARY KEY (id);



ALTER TABLE ONLY public.terms
    ADD CONSTRAINT terms_pkey PRIMARY KEY (id);




ALTER TABLE ONLY public.users
    ADD CONSTRAINT users_pkey PRIMARY KEY (id);




CREATE INDEX academic_years_school_idx ON public.academic_years USING btree (school_id);




CREATE INDEX audit_entity_idx ON public.audit_logs USING btree (entity, entity_id);




CREATE INDEX audit_school_created_idx ON public.audit_logs USING btree (school_id, created_at);




CREATE UNIQUE INDEX classes_school_name_idx ON public.classes USING btree (school_id, name);




CREATE INDEX classes_school_sort_idx ON public.classes USING btree (school_id, sort_order);




CREATE UNIQUE INDEX fee_items_school_code_idx ON public.fee_items USING btree (school_id, code);



CREATE UNIQUE INDEX fee_structures_unique_idx ON public.fee_structures USING btree (school_id, academic_year_id, term_id, class_id);



CREATE INDEX guardians_school_phone_idx ON public.guardians USING btree (school_id, phone);




CREATE INDEX payments_checkout_idx ON public.payments USING btree (checkout_request_id);



CREATE INDEX payments_mpesa_receipt_idx ON public.payments USING btree (mpesa_receipt_no);




CREATE INDEX payments_school_created_idx ON public.payments USING btree (school_id, created_at);




CREATE INDEX payments_school_status_date_idx ON public.payments USING btree (school_id, payment_status, created_at);




CREATE INDEX payments_status_idx ON public.payments USING btree (school_id, payment_status);



CREATE INDEX payments_student_idx ON public.payments USING btree (student_id);


--
-- Name: portal_tokens_token_idx; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX portal_tokens_token_idx ON public.guardian_portal_tokens USING btree (token);


--
-- Name: role_perm_idx; Type: INDEX; Schema: public; Owner: postgres
--

CREATE UNIQUE INDEX role_perm_idx ON public.role_permissions USING btree (role_id, permission_id);


--
-- Name: roles_school_slug_idx; Type: INDEX; Schema: public; Owner: postgres
--

CREATE UNIQUE INDEX roles_school_slug_idx ON public.roles USING btree (school_id, slug);


--
-- Name: sms_messages_school_created_idx; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX sms_messages_school_created_idx ON public.sms_messages USING btree (school_id, created_at);


--
-- Name: sms_templates_school_slug_idx; Type: INDEX; Schema: public; Owner: postgres
--

CREATE UNIQUE INDEX sms_templates_school_slug_idx ON public.sms_templates USING btree (school_id, slug);


--
-- Name: streams_class_name_idx; Type: INDEX; Schema: public; Owner: postgres
--

CREATE UNIQUE INDEX streams_class_name_idx ON public.streams USING btree (class_id, name);


--
-- Name: student_fee_account_idx; Type: INDEX; Schema: public; Owner: postgres
--

CREATE UNIQUE INDEX student_fee_account_idx ON public.student_fee_accounts USING btree (student_id, term_id);


--
-- Name: student_fee_accounts_school_balance_idx; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX student_fee_accounts_school_balance_idx ON public.student_fee_accounts USING btree (school_id, balance);


--
-- Name: student_fee_accounts_school_idx; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX student_fee_accounts_school_idx ON public.student_fee_accounts USING btree (school_id, status);


--
-- Name: student_fee_accounts_student_date_idx; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX student_fee_accounts_student_date_idx ON public.student_fee_accounts USING btree (student_id, created_at);


--
-- Name: student_guardian_idx; Type: INDEX; Schema: public; Owner: postgres
--

CREATE UNIQUE INDEX student_guardian_idx ON public.student_guardians USING btree (student_id, guardian_id);


--
-- Name: students_class_idx; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX students_class_idx ON public.students USING btree (class_id);


--
-- Name: students_school_admission_idx; Type: INDEX; Schema: public; Owner: postgres
--

CREATE UNIQUE INDEX students_school_admission_idx ON public.students USING btree (school_id, admission_no);


--
-- Name: students_status_idx; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX students_status_idx ON public.students USING btree (school_id, status);


--
-- Name: terms_school_year_idx; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX terms_school_year_idx ON public.terms USING btree (school_id, academic_year_id);


--
-- Name: users_role_idx; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX users_role_idx ON public.users USING btree (role_id);


--
-- Name: users_school_email_idx; Type: INDEX; Schema: public; Owner: postgres
--

CREATE UNIQUE INDEX users_school_email_idx ON public.users USING btree (school_id, email);


--
-- Name: academic_years academic_years_school_id_schools_id_fk; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.academic_years
    ADD CONSTRAINT academic_years_school_id_schools_id_fk FOREIGN KEY (school_id) REFERENCES public.schools(id) ON DELETE CASCADE;


--
-- Name: audit_logs audit_logs_school_id_schools_id_fk; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.audit_logs
    ADD CONSTRAINT audit_logs_school_id_schools_id_fk FOREIGN KEY (school_id) REFERENCES public.schools(id) ON DELETE CASCADE;


--
-- Name: audit_logs audit_logs_user_id_users_id_fk; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.audit_logs
    ADD CONSTRAINT audit_logs_user_id_users_id_fk FOREIGN KEY (user_id) REFERENCES public.users(id) ON DELETE SET NULL;


--
-- Name: classes classes_school_id_schools_id_fk; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.classes
    ADD CONSTRAINT classes_school_id_schools_id_fk FOREIGN KEY (school_id) REFERENCES public.schools(id) ON DELETE CASCADE;


--
-- Name: fee_items fee_items_school_id_schools_id_fk; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.fee_items
    ADD CONSTRAINT fee_items_school_id_schools_id_fk FOREIGN KEY (school_id) REFERENCES public.schools(id) ON DELETE CASCADE;


--
-- Name: fee_structure_lines fee_structure_lines_fee_item_id_fee_items_id_fk; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.fee_structure_lines
    ADD CONSTRAINT fee_structure_lines_fee_item_id_fee_items_id_fk FOREIGN KEY (fee_item_id) REFERENCES public.fee_items(id) ON DELETE CASCADE;


--
-- Name: fee_structure_lines fee_structure_lines_fee_structure_id_fee_structures_id_fk; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.fee_structure_lines
    ADD CONSTRAINT fee_structure_lines_fee_structure_id_fee_structures_id_fk FOREIGN KEY (fee_structure_id) REFERENCES public.fee_structures(id) ON DELETE CASCADE;


--
-- Name: fee_structures fee_structures_academic_year_id_academic_years_id_fk; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.fee_structures
    ADD CONSTRAINT fee_structures_academic_year_id_academic_years_id_fk FOREIGN KEY (academic_year_id) REFERENCES public.academic_years(id) ON DELETE CASCADE;


--
-- Name: fee_structures fee_structures_class_id_classes_id_fk; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.fee_structures
    ADD CONSTRAINT fee_structures_class_id_classes_id_fk FOREIGN KEY (class_id) REFERENCES public.classes(id) ON DELETE CASCADE;


--
-- Name: fee_structures fee_structures_school_id_schools_id_fk; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.fee_structures
    ADD CONSTRAINT fee_structures_school_id_schools_id_fk FOREIGN KEY (school_id) REFERENCES public.schools(id) ON DELETE CASCADE;


--
-- Name: fee_structures fee_structures_term_id_terms_id_fk; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.fee_structures
    ADD CONSTRAINT fee_structures_term_id_terms_id_fk FOREIGN KEY (term_id) REFERENCES public.terms(id) ON DELETE CASCADE;


--
-- Name: guardian_portal_tokens guardian_portal_tokens_guardian_id_guardians_id_fk; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.guardian_portal_tokens
    ADD CONSTRAINT guardian_portal_tokens_guardian_id_guardians_id_fk FOREIGN KEY (guardian_id) REFERENCES public.guardians(id) ON DELETE CASCADE;


--
-- Name: guardian_portal_tokens guardian_portal_tokens_school_id_schools_id_fk; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.guardian_portal_tokens
    ADD CONSTRAINT guardian_portal_tokens_school_id_schools_id_fk FOREIGN KEY (school_id) REFERENCES public.schools(id) ON DELETE CASCADE;


--
-- Name: guardians guardians_school_id_schools_id_fk; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.guardians
    ADD CONSTRAINT guardians_school_id_schools_id_fk FOREIGN KEY (school_id) REFERENCES public.schools(id) ON DELETE CASCADE;


--
-- Name: payments payments_recorded_by_id_users_id_fk; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.payments
    ADD CONSTRAINT payments_recorded_by_id_users_id_fk FOREIGN KEY (recorded_by_id) REFERENCES public.users(id) ON DELETE SET NULL;


--
-- Name: payments payments_school_id_schools_id_fk; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.payments
    ADD CONSTRAINT payments_school_id_schools_id_fk FOREIGN KEY (school_id) REFERENCES public.schools(id) ON DELETE CASCADE;


--
-- Name: payments payments_student_fee_account_id_student_fee_accounts_id_fk; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.payments
    ADD CONSTRAINT payments_student_fee_account_id_student_fee_accounts_id_fk FOREIGN KEY (student_fee_account_id) REFERENCES public.student_fee_accounts(id);


--
-- Name: payments payments_student_id_students_id_fk; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.payments
    ADD CONSTRAINT payments_student_id_students_id_fk FOREIGN KEY (student_id) REFERENCES public.students(id) ON DELETE CASCADE;


--
-- Name: role_permissions role_permissions_permission_id_permissions_id_fk; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.role_permissions
    ADD CONSTRAINT role_permissions_permission_id_permissions_id_fk FOREIGN KEY (permission_id) REFERENCES public.permissions(id) ON DELETE CASCADE;


--
-- Name: role_permissions role_permissions_role_id_roles_id_fk; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.role_permissions
    ADD CONSTRAINT role_permissions_role_id_roles_id_fk FOREIGN KEY (role_id) REFERENCES public.roles(id) ON DELETE CASCADE;


--
-- Name: roles roles_school_id_schools_id_fk; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.roles
    ADD CONSTRAINT roles_school_id_schools_id_fk FOREIGN KEY (school_id) REFERENCES public.schools(id) ON DELETE CASCADE;


--
-- Name: sms_broadcasts sms_broadcasts_school_id_schools_id_fk; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.sms_broadcasts
    ADD CONSTRAINT sms_broadcasts_school_id_schools_id_fk FOREIGN KEY (school_id) REFERENCES public.schools(id) ON DELETE CASCADE;


--
-- Name: sms_broadcasts sms_broadcasts_sent_by_id_users_id_fk; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.sms_broadcasts
    ADD CONSTRAINT sms_broadcasts_sent_by_id_users_id_fk FOREIGN KEY (sent_by_id) REFERENCES public.users(id) ON DELETE SET NULL;


--
-- Name: sms_messages sms_messages_payment_id_payments_id_fk; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.sms_messages
    ADD CONSTRAINT sms_messages_payment_id_payments_id_fk FOREIGN KEY (payment_id) REFERENCES public.payments(id);


--
-- Name: sms_messages sms_messages_school_id_schools_id_fk; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.sms_messages
    ADD CONSTRAINT sms_messages_school_id_schools_id_fk FOREIGN KEY (school_id) REFERENCES public.schools(id) ON DELETE CASCADE;


--
-- Name: sms_messages sms_messages_sent_by_id_users_id_fk; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.sms_messages
    ADD CONSTRAINT sms_messages_sent_by_id_users_id_fk FOREIGN KEY (sent_by_id) REFERENCES public.users(id) ON DELETE SET NULL;


--
-- Name: sms_messages sms_messages_student_id_students_id_fk; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.sms_messages
    ADD CONSTRAINT sms_messages_student_id_students_id_fk FOREIGN KEY (student_id) REFERENCES public.students(id);


--
-- Name: sms_messages sms_messages_template_id_sms_templates_id_fk; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.sms_messages
    ADD CONSTRAINT sms_messages_template_id_sms_templates_id_fk FOREIGN KEY (template_id) REFERENCES public.sms_templates(id);


--
-- Name: sms_templates sms_templates_school_id_schools_id_fk; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.sms_templates
    ADD CONSTRAINT sms_templates_school_id_schools_id_fk FOREIGN KEY (school_id) REFERENCES public.schools(id) ON DELETE CASCADE;


--
-- Name: streams streams_class_id_classes_id_fk; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.streams
    ADD CONSTRAINT streams_class_id_classes_id_fk FOREIGN KEY (class_id) REFERENCES public.classes(id) ON DELETE CASCADE;


--
-- Name: student_fee_accounts student_fee_accounts_academic_year_id_academic_years_id_fk; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.student_fee_accounts
    ADD CONSTRAINT student_fee_accounts_academic_year_id_academic_years_id_fk FOREIGN KEY (academic_year_id) REFERENCES public.academic_years(id);


--
-- Name: student_fee_accounts student_fee_accounts_fee_structure_id_fee_structures_id_fk; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.student_fee_accounts
    ADD CONSTRAINT student_fee_accounts_fee_structure_id_fee_structures_id_fk FOREIGN KEY (fee_structure_id) REFERENCES public.fee_structures(id);


--
-- Name: student_fee_accounts student_fee_accounts_school_id_schools_id_fk; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.student_fee_accounts
    ADD CONSTRAINT student_fee_accounts_school_id_schools_id_fk FOREIGN KEY (school_id) REFERENCES public.schools(id) ON DELETE CASCADE;


--
-- Name: student_fee_accounts student_fee_accounts_student_id_students_id_fk; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.student_fee_accounts
    ADD CONSTRAINT student_fee_accounts_student_id_students_id_fk FOREIGN KEY (student_id) REFERENCES public.students(id) ON DELETE CASCADE;


--
-- Name: student_fee_accounts student_fee_accounts_term_id_terms_id_fk; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.student_fee_accounts
    ADD CONSTRAINT student_fee_accounts_term_id_terms_id_fk FOREIGN KEY (term_id) REFERENCES public.terms(id);


--
-- Name: student_guardians student_guardians_guardian_id_guardians_id_fk; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.student_guardians
    ADD CONSTRAINT student_guardians_guardian_id_guardians_id_fk FOREIGN KEY (guardian_id) REFERENCES public.guardians(id) ON DELETE CASCADE;


--
-- Name: student_guardians student_guardians_student_id_students_id_fk; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.student_guardians
    ADD CONSTRAINT student_guardians_student_id_students_id_fk FOREIGN KEY (student_id) REFERENCES public.students(id) ON DELETE CASCADE;


--
-- Name: students students_class_id_classes_id_fk; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.students
    ADD CONSTRAINT students_class_id_classes_id_fk FOREIGN KEY (class_id) REFERENCES public.classes(id);


--
-- Name: students students_school_id_schools_id_fk; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.students
    ADD CONSTRAINT students_school_id_schools_id_fk FOREIGN KEY (school_id) REFERENCES public.schools(id) ON DELETE CASCADE;


--
-- Name: students students_stream_id_streams_id_fk; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.students
    ADD CONSTRAINT students_stream_id_streams_id_fk FOREIGN KEY (stream_id) REFERENCES public.streams(id);


--
-- Name: terms terms_academic_year_id_academic_years_id_fk; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.terms
    ADD CONSTRAINT terms_academic_year_id_academic_years_id_fk FOREIGN KEY (academic_year_id) REFERENCES public.academic_years(id) ON DELETE CASCADE;


--
-- Name: terms terms_school_id_schools_id_fk; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.terms
    ADD CONSTRAINT terms_school_id_schools_id_fk FOREIGN KEY (school_id) REFERENCES public.schools(id) ON DELETE CASCADE;


--
-- Name: users users_role_id_roles_id_fk; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.users
    ADD CONSTRAINT users_role_id_roles_id_fk FOREIGN KEY (role_id) REFERENCES public.roles(id);


--
-- Name: users users_school_id_schools_id_fk; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.users
    ADD CONSTRAINT users_school_id_schools_id_fk FOREIGN KEY (school_id) REFERENCES public.schools(id) ON DELETE CASCADE;


--
-- PostgreSQL database dump complete
--


