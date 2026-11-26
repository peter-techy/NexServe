"use client";

import * as React from "react";
import { useActionState } from "react";
import Link from "next/link";
import { PageHeader } from "@/components/ui/page-header";
import { Card, CardHeader, CardBody } from "@/components/ui/card";
import { Field, Input, Textarea, Select, Checkbox } from "@/components/ui/form";
import { SubmitButton } from "@/components/ui/submit-button";
import { Button } from "@/components/ui/button";
import { Alert } from "@/components/ui/feedback";
import { createClientWithActivityAction, getAvailableHrAction } from "@/app/actions/clients";
import type { HrMember } from "@/lib/auth";
import { Image as ImageIcon, Mic, Upload, X, Volume2, FileCheck, Send, UserCheck } from "lucide-react";
import type { ActionState } from "@/lib/types";

const initialState: ActionState = {};

export default function NewClientPage() {
  const [state, formAction] = useActionState(createClientWithActivityAction, initialState);

  const [contactSource, setContactSource] = React.useState("LinkedIn");
  const [workStatus, setWorkStatus] = React.useState("Followup");
  const [selectedCriteria, setSelectedCriteria] = React.useState<string[]>(["Digital Marketing"]);
  const [followUpRequired, setFollowUpRequired] = React.useState(true);
  const [forwardToHr, setForwardToHr] = React.useState(false);
  const [hrList, setHrList] = React.useState<HrMember[]>([]);
  const [selectedHrId, setSelectedHrId] = React.useState("");
  const [chatFiles, setChatFiles] = React.useState<File[]>([]);
  const [callFiles, setCallFiles] = React.useState<File[]>([]);
  const [proofError, setProofError] = React.useState<string | null>(null);
  const chatInputRef = React.useRef<HTMLInputElement>(null);
  const callInputRef = React.useRef<HTMLInputElement>(null);
  const proofSectionRef = React.useRef<HTMLDivElement>(null);

  React.useEffect(() => {
    if (workStatus === "Done") {
      getAvailableHrAction().then((members) => {
        const onlyHr = members.filter((m) => m.role === "hr" && m.department === "HR");
        setHrList(onlyHr);
        if (onlyHr.length > 0 && !selectedHrId) {
          setSelectedHrId(onlyHr[0].id);
        }
      });
    }
  }, [workStatus, selectedHrId]);

  const validHrList = React.useMemo(() => {
    return hrList.filter((m) => m.role === "hr" && m.department === "HR");
  }, [hrList]);

  const handleCriteriaToggle = (criterion: string) => {
    setSelectedCriteria(prev =>
      prev.includes(criterion) ? prev.filter(c => c !== criterion) : [...prev, criterion]
    );
  };

  const handleStatusChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const val = e.target.value;
    setWorkStatus(val);
    if (val === "Followup") {
      setFollowUpRequired(true);
    }
  };

  const syncInputFiles = (input: HTMLInputElement | null, files: File[]) => {
    if (!input) return;
    const dt = new DataTransfer();
    files.forEach((f) => dt.items.add(f));
    input.files = dt.files;
  };

  const handleChatFilesChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    setChatFiles(files);
    if (files.length > 0) setProofError(null);
  };

  const handleCallFilesChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    setCallFiles(files);
    if (files.length > 0) setProofError(null);
  };

  const removeChatFile = (index: number) => {
    const next = chatFiles.filter((_, i) => i !== index);
    setChatFiles(next);
    syncInputFiles(chatInputRef.current, next);
  };

  const removeCallFile = (index: number) => {
    const next = callFiles.filter((_, i) => i !== index);
    setCallFiles(next);
    syncInputFiles(callInputRef.current, next);
  };

  const handleFormSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    const hasChat = (chatInputRef.current?.files?.length || 0) > 0 || chatFiles.length > 0;
    const hasCall = (callInputRef.current?.files?.length || 0) > 0 || callFiles.length > 0;
    if (!hasChat && !hasCall) {
      e.preventDefault();
      setProofError("At least one interaction proof (chat screenshot or call recording) is required.");
      proofSectionRef.current?.scrollIntoView({ behavior: "smooth", block: "center" });
      return;
    }
    setProofError(null);
  };

  return (
    <div className="max-w-4xl mx-auto">
      <PageHeader
        title="Add Client & Activity Record"
        description="Log contact information and initial interaction outcomes"
        breadcrumbs={[
          { label: "Dashboard", href: "/sales/dashboard" },
          { label: "Clients", href: "/sales/clients" },
          { label: "New Client Record" },
        ]}
      />

      <form action={formAction} onSubmit={handleFormSubmit}>
        {state?.message && !state.ok && (
          <Alert tone="danger" className="mb-6">{state.message}</Alert>
        )}

        <div className="space-y-6">
          {/* Section A: Contact Information */}
          <Card>
            <CardHeader
              title="A. Contact Information"
              description="Primary point of contact and organisation details"
            />
            <CardBody className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <Field
                  label="Person's Name"
                  htmlFor="person_name"
                  required
                  errors={state?.fieldErrors?.person_name}
                >
                  <Input id="person_name" name="person_name" placeholder="e.g. John Doe" required />
                </Field>

                <Field
                  label="Business Name"
                  htmlFor="business_name"
                  required
                  errors={state?.fieldErrors?.business_name}
                >
                  <Input id="business_name" name="business_name" placeholder="e.g. Acme Corp" required />
                </Field>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <Field
                  label="Location"
                  htmlFor="location"
                  required
                  errors={state?.fieldErrors?.location}
                >
                  <Input id="location" name="location" placeholder="e.g. Bangalore, KA" required />
                </Field>

                <Field
                  label="Client Number / Phone"
                  htmlFor="client_number"
                  errors={state?.fieldErrors?.client_number}
                >
                  <Input id="client_number" name="client_number" placeholder="e.g. +91 98765 43210" />
                </Field>
              </div>
            </CardBody>
          </Card>

          {/* Section B: Contact Source */}
          <Card>
            <CardHeader
              title="B. Source of Contact"
              description="Where was this lead or client acquired?"
            />
            <CardBody className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <Field
                  label="Contact Source"
                  htmlFor="contact_source"
                  required
                  errors={state?.fieldErrors?.contact_source}
                >
                  <Select
                    id="contact_source"
                    name="contact_source"
                    value={contactSource}
                    onChange={(e) => setContactSource(e.target.value)}
                    required
                  >
                    <option value="LinkedIn">LinkedIn</option>
                    <option value="Referral">Referral</option>
                    <option value="Phone Call">Phone Call</option>
                    <option value="Email">Email</option>
                    <option value="Website">Website</option>
                    <option value="Social Media">Social Media</option>
                    <option value="Walk-in">Walk-in</option>
                    <option value="Other">Other</option>
                  </Select>
                </Field>

                {contactSource === "Other" && (
                  <Field
                    label="Specify Contact Source"
                    htmlFor="contact_source_other"
                    required
                    errors={state?.fieldErrors?.contact_source_other}
                  >
                    <Input
                      id="contact_source_other"
                      name="contact_source_other"
                      placeholder="e.g. Trade Expo, Webinar"
                      required
                    />
                  </Field>
                )}
              </div>
            </CardBody>
          </Card>

          {/* Section C: Client Review & Notes */}
          <Card>
            <CardHeader
              title="C. Client Review & Observations"
              description="Record qualitative feedback, requirements and conversation summary"
            />
            <CardBody className="space-y-4">
              <Field
                label="Review of the Client"
                htmlFor="client_review"
                required
                errors={state?.fieldErrors?.client_review}
                hint="Summarise what the client discussed, their pain points and readiness"
              >
                <Textarea
                  id="client_review"
                  name="client_review"
                  placeholder="Enter detailed client observations..."
                  rows={4}
                  required
                />
              </Field>

              <Field
                label="Internal Notes (Optional)"
                htmlFor="notes"
              >
                <Textarea
                  id="notes"
                  name="notes"
                  placeholder="Private internal notes or context..."
                  rows={2}
                />
              </Field>
            </CardBody>
          </Card>

          {/* Section D & E: Criteria & Work Status */}
          <Card>
            <CardHeader
              title="D & E. Criteria & Work Status"
              description="Specify the engagement areas and current work status"
            />
            <CardBody className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-ink mb-2">
                  Criteria (Select one or more) <span className="text-danger">*</span>
                </label>
                <div className="flex flex-wrap gap-4">
                  {["Digital Marketing", "Content Creation", "Special Demand"].map((crit) => (
                    <label key={crit} className="flex items-center gap-2 cursor-pointer text-sm">
                      <input
                        type="checkbox"
                        name="criteria"
                        value={crit}
                        checked={selectedCriteria.includes(crit)}
                        onChange={() => handleCriteriaToggle(crit)}
                        className="size-4 rounded border-line-strong text-brand-teal accent-[#187890]"
                      />
                      <span>{crit}</span>
                    </label>
                  ))}
                </div>
                {state?.fieldErrors?.criteria && (
                  <p className="text-xs text-danger mt-1">{state.fieldErrors.criteria[0]}</p>
                )}
              </div>

              <Field
                label="General Criteria Description"
                htmlFor="criteria_description"
                hint="Detail the client's expectations for the selected service areas"
              >
                <Textarea
                  id="criteria_description"
                  name="criteria_description"
                  placeholder="Provide scope details for marketing or content creation..."
                  rows={3}
                />
              </Field>

              {selectedCriteria.includes("Special Demand") && (
                <Field
                  label="Special Demand Description"
                  htmlFor="special_demand_description"
                  required
                  errors={state?.fieldErrors?.special_demand_description}
                >
                  <Textarea
                    id="special_demand_description"
                    name="special_demand_description"
                    placeholder="Describe specific custom technical or operational requirements..."
                    rows={3}
                    required
                  />
                </Field>
              )}

              <div className="pt-2 border-t border-line grid grid-cols-1 sm:grid-cols-2 gap-4">
                <Field
                  label="Status of the Work"
                  htmlFor="work_status"
                  required
                >
                  <Select
                    id="work_status"
                    name="work_status"
                    value={workStatus}
                    onChange={handleStatusChange}
                    required
                  >
                    <option value="Followup">Followup</option>
                    <option value="Done">Done</option>
                    <option value="Cancelled">Cancelled</option>
                  </Select>
                </Field>

                {workStatus === "Done" && (
                  <>
                    {/* Deal is automatically won when marked Done */}
                    <input type="hidden" name="deal_outcome" value="won" />

                    <div className="sm:col-span-2 rounded-xl border border-brand-teal/30 bg-brand-teal-50/60 p-4 space-y-3">
                      <div className="flex items-center justify-between">
                        <label className="flex items-center gap-2 cursor-pointer font-semibold text-xs text-brand-navy">
                          <input
                            type="checkbox"
                            name="forward_to_hr"
                            checked={forwardToHr}
                            onChange={(e) => setForwardToHr(e.target.checked)}
                            className="size-4 rounded border-line-strong text-brand-teal accent-[#187890]"
                          />
                          <span className="flex items-center gap-1.5">
                            <Send className="size-3.5 text-brand-teal" /> Forward this Deal to HR upon creation
                          </span>
                        </label>
                        <span className="text-[11px] text-ink-subtle">
                          Only concerned HRs (no admins)
                        </span>
                      </div>

                      {forwardToHr && (
                        <div className="space-y-3 pt-3 border-t border-brand-teal/20">
                          <Field
                            label="Concerned HR Representative"
                            htmlFor="assigned_hr_id"
                            required
                            hint="Select the specific HR member responsible for client onboarding"
                          >
                            <Select
                              id="assigned_hr_id"
                              name="assigned_hr_id"
                              value={selectedHrId}
                              onChange={(e) => setSelectedHrId(e.target.value)}
                              required={forwardToHr}
                            >
                              <option value="" disabled>-- Select Concerned HR --</option>
                              {validHrList.map((hr) => {
                                const isSapan = hr.fullName.toLowerCase().includes("sapan");
                                const displayName = isSapan ? "Sapan (Vir Sapan Pratap Anand)" : hr.fullName;
                                return (
                                  <option key={hr.id} value={hr.id}>
                                    {displayName} — {hr.email}
                                  </option>
                                );
                              })}
                            </Select>
                          </Field>

                          <Field
                            label="Handover Notes for HR (Optional)"
                            htmlFor="handover_notes"
                          >
                            <Textarea
                              id="handover_notes"
                              name="handover_notes"
                              placeholder="e.g. Client agreed on package. Needs contract copy sent by Monday."
                              rows={2}
                            />
                          </Field>
                        </div>
                      )}
                    </div>
                  </>
                )}
              </div>
            </CardBody>
          </Card>

          {/* Section F: Follow-up Details */}
          <Card>
            <CardHeader
              title="F. Follow-up Details"
              description="Configure reminders and scheduled next steps"
            />
            <CardBody className="space-y-4">
              <label className="flex items-center gap-2 cursor-pointer text-sm font-medium text-ink">
                <Checkbox
                  name="follow_up_required"
                  checked={followUpRequired}
                  onChange={(e) => setFollowUpRequired(e.target.checked)}
                />
                <span>Follow-up Required</span>
              </label>

              {followUpRequired && (
                <div className="space-y-4 pt-2">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <Field
                      label="Follow-up Date"
                      htmlFor="follow_up_date"
                      required
                      errors={state?.fieldErrors?.follow_up_date}
                    >
                      <Input
                        id="follow_up_date"
                        name="follow_up_date"
                        type="date"
                        required={followUpRequired}
                      />
                    </Field>

                    <Field
                      label="Follow-up Time"
                      htmlFor="follow_up_time"
                    >
                      <Input
                        id="follow_up_time"
                        name="follow_up_time"
                        type="time"
                        defaultValue="10:00"
                      />
                    </Field>
                  </div>

                  <Field
                    label="Follow-up Notes / Objective"
                    htmlFor="follow_up_notes"
                  >
                    <Input
                      id="follow_up_notes"
                      name="follow_up_notes"
                      placeholder="e.g. Review revised proposal with VP of Marketing"
                    />
                  </Field>
                </div>
              )}
            </CardBody>
          </Card>

          {/* Section G: Interaction Proofs (Chat Photos & Call Recordings) */}
          <div ref={proofSectionRef}>
            <Card>
              <CardHeader
                title={
                  <>
                    G. Interaction Proofs &amp; Recordings <span className="text-danger">*</span>
                  </>
                }
                description="Attach WhatsApp / LinkedIn chat screenshots or call recording audio to verify this conversation (Required)"
              />
              <CardBody className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {/* Chat Photos Dropzone */}
                  <div className="rounded-2xl border-2 border-dashed border-sky-200 bg-sky-50/40 p-4">
                    <div className="flex items-center gap-2 mb-2 text-sky-800 font-semibold text-xs">
                      <ImageIcon className="size-4 text-sky-600" />
                      <span>Chat Screenshots &amp; Photos</span>
                    </div>
                    <p className="text-[11px] text-ink-muted mb-3">
                      Upload screenshots of conversation proof (PNG, JPG, WebP)
                    </p>
                    <label className="flex items-center justify-center gap-2 px-3 py-2 rounded-xl bg-white border border-sky-300 text-sky-700 text-xs font-semibold cursor-pointer hover:bg-sky-50 transition shadow-2xs">
                      <Upload className="size-3.5" /> Select Chat Photo(s)
                      <input
                        ref={chatInputRef}
                        type="file"
                        name="chat_photos"
                        accept="image/*"
                        multiple
                        onChange={handleChatFilesChange}
                        className="hidden"
                      />
                    </label>
                    {chatFiles.length > 0 && (
                      <ul className="mt-3 space-y-1.5">
                        {chatFiles.map((file, idx) => (
                          <li
                            key={`${file.name}-${file.size}-${idx}`}
                            className="flex items-center justify-between gap-2 rounded-lg bg-white border border-sky-200 px-2.5 py-1.5 text-xs text-ink"
                          >
                            <span className="flex items-center gap-1.5 min-w-0">
                              <FileCheck className="size-3.5 text-sky-600 shrink-0" />
                              <span className="truncate">{file.name}</span>
                            </span>
                            <button
                              type="button"
                              onClick={() => removeChatFile(idx)}
                              className="text-ink-subtle hover:text-danger shrink-0"
                              aria-label={`Remove ${file.name}`}
                            >
                              <X className="size-3.5" />
                            </button>
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>

                  {/* Call Recordings Dropzone */}
                  <div className="rounded-2xl border-2 border-dashed border-amber-200 bg-amber-50/40 p-4">
                    <div className="flex items-center gap-2 mb-2 text-amber-800 font-semibold text-xs">
                      <Mic className="size-4 text-amber-600" />
                      <span>Call Recordings &amp; Voice Notes</span>
                    </div>
                    <p className="text-[11px] text-ink-muted mb-3">
                      Upload phone call audio or voice note (MP3, M4A, WAV)
                    </p>
                    <label className="flex items-center justify-center gap-2 px-3 py-2 rounded-xl bg-white border border-amber-300 text-amber-700 text-xs font-semibold cursor-pointer hover:bg-amber-50 transition shadow-2xs">
                      <Upload className="size-3.5" /> Select Call Recording(s)
                      <input
                        ref={callInputRef}
                        type="file"
                        name="call_recordings"
                        accept="audio/*,.m4a,.mp3,.wav,.ogg"
                        multiple
                        onChange={handleCallFilesChange}
                        className="hidden"
                      />
                    </label>
                    {callFiles.length > 0 && (
                      <ul className="mt-3 space-y-1.5">
                        {callFiles.map((file, idx) => (
                          <li
                            key={`${file.name}-${file.size}-${idx}`}
                            className="flex items-center justify-between gap-2 rounded-lg bg-white border border-amber-200 px-2.5 py-1.5 text-xs text-ink"
                          >
                            <span className="flex items-center gap-1.5 min-w-0">
                              <Volume2 className="size-3.5 text-amber-600 shrink-0" />
                              <span className="truncate">{file.name}</span>
                            </span>
                            <button
                              type="button"
                              onClick={() => removeCallFile(idx)}
                              className="text-ink-subtle hover:text-danger shrink-0"
                              aria-label={`Remove ${file.name}`}
                            >
                              <X className="size-3.5" />
                            </button>
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>
                </div>

                {(proofError || state?.fieldErrors?.proofs?.[0]) && (
                  <p className="text-xs text-danger font-medium">
                    {proofError || state?.fieldErrors?.proofs?.[0]}
                  </p>
                )}
              </CardBody>
            </Card>
          </div>

          <div className="flex items-center justify-end gap-3 pt-4">
            <Button asChild variant="secondary">
              <Link href="/sales/clients">Cancel</Link>
            </Button>
            <SubmitButton pendingText="Saving Record…">
              Save Client Record
            </SubmitButton>
          </div>
        </div>
      </form>
    </div>
  );
}
