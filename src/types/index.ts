export interface User {
    activecampaign_contact_id: string;
    allow_multiprop: boolean;
    calry_integrations: CalryIntegrations;
    calry_sync: boolean;
    contact_information: ContactInformation;
    date_created: string;
    email: string;
    first_name: string;
    integrations: Integrations;
    last_name: string;
    monday_item_id: string;
    phone_number: string | null;
    properties: string[];
    property_data: { [key: string]: PropertyDatum };
    stripe_customer_ID: string;
    stripe_subscription_ID: string;
    subscr_payment_good_until: string;
    subscr_payments: number;
    subscr_plan: string;
    subscr_props_allowed: number;
    subscr_status: string;
    trial_ends: string;
    user_region: UserRegion;
}

export interface CalryIntegrations {
    hospitable: Hospitable;
}

export interface Hospitable {
    integrationAccountId: string;
    integrationAccountName: string;
    workspaceId: string;
}

export interface ContactInformation {
    email: Email;
    slack: Slack;
    sms: { [key: string]: Sm };
    webhook: { [key: string]: Contact };
    whatsapp: { [key: string]: Contact };
}

export interface Email {
    [key: string]: Contact;
}

export interface Contact {
    name: string;
}

export interface Slack {
    [key: string]: SlackChannel;
}

export interface SlackChannel {
    channel: string;
    channel_id: string;
}

export interface Sm {
    last_confirmation_sent: string | null;
    name: string;
}

export interface Integrations {
    // Empty interface for future integrations
}

export interface PropertyDatum {
    chatbot_key: string;
    status_statement: StatusStatement;
    thumbnail_image: string | null;
    toggle_status: ToggleStatus;
    setup_status?: SetupStatus;
    is_locked?: boolean;
}

export enum SetupStatus {
    FilesAdded = "files_added",
    PmsIntegrated = "pms_integrated",
}

export enum StatusStatement {
    CurrentlyOFFUntilManuallyUnStopped = "Currently OFF (until manually un-stopped)",
    CurrentlyOFFUntilScheduledON = "Currently OFF (until scheduled ON)",
    CurrentlyRESPONDINGToAllGuests = "Currently RESPONDING to all guests",
}

export enum ToggleStatus {
    ForcedOff = "FORCED_OFF",
    On = "ON",
}

export interface UserRegion {
    "Area Code": string | null;
    City: string;
    Country: string;
    State: string | null;
    time_zone_name: string;
}

export interface Property {
    id: string;
    name: string;
    data: PropertyDatum;
}

export interface APIResponse {
    user: User;
}

// Questionnaire Types
export interface QuestionnaireResponse {
    questionnaire: QuestionnaireData;
}

export interface QuestionnaireData {
    metadata: Metadata;
    questionnaire: QuestionnaireQuestionnaire;
}

export interface Metadata {
    reservation_stages: string[];
    section_order: string[];
    subsection_order: SubsectionOrder;
    use_for_knowledge_base: boolean;
}

export interface SubsectionOrder {
    Amenities: string[];
    Basics: string[];
    "Listing Details": string[];
    SOPs: string[];
    "Topics to Avoid": string[];
}

export interface QuestionnaireQuestionnaire {
    Amenities: Amenities;
    Basics: Basics;
    "Listing Details": ListingDetails;
    SOPs: SOPS;
    "Topics to Avoid": TopicsToAvoid;
}

export interface Amenities {
    Family: QuestionItem[];
    Indoor: QuestionItem[];
    More: QuestionItem[];
    Outdoor: QuestionItem[];
}

export interface QuestionItem {
    hide_for_reservations: string[];
    options: string[];
    placeholder_text: string;
    question_type: string;
    response_options: string[];
    response_text: string[];
}

export interface Basics {
    Location: LocationQuestion[];
}

export interface LocationQuestion {
    hide_for_reservations: string[];
    options?: string[];
    question_text: string;
    question_type: string;
    response_option?: string | null;
    response_text: string | null;
    placeholder_text?: string;
}

export interface ListingDetails {
    Booking: DetailQuestion[];
    "Check-in and Check-out": DetailQuestion[];
    Details: DetailQuestion[];
}

export interface DetailQuestion {
    hide_for_reservations: string[];
    placeholder_text: string;
    question_text: string;
    question_type: string;
    response_text: string | null;
}

export interface SOPS {
    "Check-In & Check-Out": DetailQuestion[];
    Emergencies: DetailQuestion[];
    "Guest Issues": DetailQuestion[];
    "Guest Requests": DetailQuestion[];
    Other: DetailQuestion[];
    Rules: DetailQuestion[];
}

export interface TopicsToAvoid {
    "Topics to Avoid": DetailQuestion[];
}
