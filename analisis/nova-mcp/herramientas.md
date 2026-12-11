# Herramientas del MCP de Nova Recruiter

Generado por `analisis/scripts/nova-mcp/catalogo.py` a partir de `analisis/nova-mcp/tools.json` (respuesta de `tools/list` del servidor). No editar a mano.

165 herramientas en 15 familias: 65 de lectura, 51 de escritura y 49 destructivas, según las anotaciones que declara el propio servidor (`readOnlyHint`, `destructiveHint`). «Destructiva» es la marca del servidor para lo que borra, sustituye, envía, comparte o gasta. Los parámetros obligatorios llevan `*`.

| Familia | Herramientas | Lectura | Escritura | Destructivas |
|---|---|---|---|---|
| `search_*` | 8 | 3 | 2 | 3 |
| `shortlist_*` | 10 | 3 | 2 | 5 |
| `campaign_*` | 23 | 9 | 5 | 9 |
| `profile_*` | 5 | 4 | 1 | 0 |
| `contact_*` | 3 | 1 | 1 | 1 |
| `conversation_*` | 8 | 3 | 2 | 3 |
| `provider_*` | 3 | 1 | 1 | 1 |
| `ats_*` | 49 | 21 | 14 | 14 |
| `candidate_*` | 2 | 0 | 0 | 2 |
| `crm_*` | 39 | 13 | 19 | 7 |
| `company_*` | 11 | 4 | 3 | 4 |
| `taxonomy_*` | 1 | 1 | 0 | 0 |
| `agent_*` | 1 | 0 | 1 | 0 |
| `credits_*` | 1 | 1 | 0 | 0 |
| `teammate_*` | 1 | 1 | 0 | 0 |

## `search_*` (8)

| Herramienta | Tipo | Qué hace (primera frase de su descripción) | Parámetros |
|---|---|---|---|
| `search_list` | lectura | List the searches the recruiter can see: every public search of the team and the private ones they created or were added to. | `search` (string), `limit` (number), `offset` (number), `sort` (enum), `order` (enum) |
| `search_get` | lectura | Get a single search by ID with criteria details | `searchId*` (number) |
| `search_create` | escritura | Creates a new saved search in Nova. | `title*` (string), `description` (string), `searchCriteria*` (object) |
| `search_update` | escritura | Changes this saved search's title, description or criteria. | `searchId*` (number), `title` (string), `description` (string), `searchCriteria` (object) |
| `search_share` | destructiva | Sets who can see this search, replacing its current visibility and teammates. | `searchId*` (number), `visibility*` (enum), `memberIds` (array<integer>) |
| `search_delete` | destructiva | Deletes this saved search. | `searchId*` (number) |
| `search_execute` | destructiva | Runs this search, which spends one search execution and replaces its previous results. | `searchId*` (number), `limit` (number), `sort` (enum) |
| `search_results` | lectura | Get paginated search results. | `searchId*` (number), `limit` (number), `offset` (number), `sort` (enum), `isOpenToWork` (boolean) |

## `shortlist_*` (10)

| Herramienta | Tipo | Qué hace (primera frase de su descripción) | Parámetros |
|---|---|---|---|
| `shortlist_list` | lectura | List the shortlists the recruiter can see: every public list of the team and the private ones they created or were added to. | `search` (string), `limit` (number), `offset` (number), `sort` (enum), `order` (enum) |
| `shortlist_get` | lectura | Get shortlist details by ID | `shortlistId*` (number) |
| `shortlist_create` | escritura | Creates a new, empty shortlist. | `name*` (string) |
| `shortlist_update` | escritura | Renames this shortlist. | `shortlistId*` (number), `name*` (string) |
| `shortlist_share` | destructiva | Sets who can see this shortlist, replacing its current visibility and teammates. | `shortlistId*` (number), `visibility*` (enum), `memberIds` (array<integer>) |
| `shortlist_delete` | destructiva | Deletes this shortlist and stops its candidates in the sequences it feeds. | `shortlistId*` (number) |
| `shortlist_profiles` | lectura | List profiles in a shortlist in the list order (sort position, the default), each with its position; totalCount is the real size of the list, not of the page. | `shortlistId*` (number), `limit` (number), `offset` (number), `sort` (enum), `order` (enum) |
| `shortlist_add_profiles` | destructiva | Adds these profiles to the shortlist, and any running sequence it feeds starts contacting them. | `shortlistId*` (number), `profileIds*` (array<string>), `position` (integer), `matches` (array<object>) |
| `shortlist_move_profiles` | destructiva | Reorders these candidates in the shortlist, which is the order its sequences contact them in, and saves the matches given for them. | `shortlistId*` (number), `profileIds*` (array<string>), `placement*` (enum), `position` (integer), `matches` (array<object>) |
| `shortlist_remove_profiles` | destructiva | Removes these profiles from the shortlist and stops them in the sequences it feeds. | `shortlistId*` (number), `profileIds*` (array<string>) |

## `campaign_*` (23)

| Herramienta | Tipo | Qué hace (primera frase de su descripción) | Parámetros |
|---|---|---|---|
| `campaign_list` | lectura | List campaigns (sequences) with optional filters, sorting and pagination. senderRepresentativeIds keeps only the sequences sent as those teammates. status: DRAFT, ACTIVE, PAUSED or FINISHED. | `search` (string), `status` (string), `senderRepresentativeIds` (array<integer>), `limit` (number), `offset` (number), `sort` (enum), `order` (enum) |
| `campaign_get` | lectura | Get campaign details with steps. timezone is the sequence's own sending timezone, null when it follows the sending account's. | `campaignId*` (number) |
| `campaign_create` | escritura | Creates a draft campaign with its message settings, without sending anything. | `name*` (string), `channelOrder*` (enum), `startsAt` (string), `timezone` (string/null), `jobDescription` (string), `language*` (string), `tone` (enum), `customTone` (string), `highlights` (string), `salary` (string), `expectedAction` (enum), `actionLink` (string), `additionalContext` (string), `clientContextId` (integer), `shortlistId` (integer), `visibility` (enum), `memberIds` (array<integer>) |
| `campaign_settings` | escritura | Changes the settings this campaign's messages are drafted and personalised with. | `campaignId*` (number), `jobDescription` (string), `language*` (string), `tone` (enum), `customTone` (string), `highlights` (string), `salary` (string), `expectedAction` (enum), `actionLink` (string), `additionalContext` (string), `clientContextId` (integer/null) |
| `campaign_list_steps` | lectura | List the campaign's channels/steps in SEND ORDER, for the per-channel review walk (replicates the UI). | `campaignId*` (number) |
| `campaign_preview_message` | lectura | Draft (AI-generate) the message for ONE channel of the campaign WITHOUT saving. | `campaignId*` (number), `stepId*` (string), `jobDescription` (string), `language*` (string), `tone` (enum), `customTone` (string), `highlights` (string), `salary` (string), `expectedAction` (enum), `actionLink` (string), `additionalContext` (string) |
| `campaign_set_message` | escritura | Saves this text as the message the campaign sends on this channel. | `campaignId*` (number), `message*` (string), `subject` (string), `stepId` (string) |
| `campaign_set_step_enabled` | escritura | Turns this channel of the campaign on or off. | `campaignId*` (number), `stepId*` (string), `enabled*` (boolean) |
| `campaign_launch` | destructiva | Launches this campaign, so Nova starts sending its messages to its candidates. | `campaignId*` (number), `previewToken*` (string) |
| `campaign_update` | escritura | Changes this campaign's name, start date or sending timezone. | `campaignId*` (number), `name` (string), `startsAt` (string), `timezone` (string/null) |
| `campaign_delete` | destructiva | Deletes this campaign, so nothing more is sent from it. | `campaignId*` (number) |
| `campaign_audiences` | lectura | Get campaign audience (profiles enrolled). | `campaignId*` (number), `limit` (number), `offset` (number) |
| `campaign_candidate_messages` | lectura | The messages specific candidates of a campaign will receive, channel by channel in send order (order matches campaign_list_steps). isCustom=true means that candidate has their own text on that channel; isCustom=false me… | `campaignId*` (number), `profileIds*` (array<string>) |
| `campaign_set_candidate_messages` | destructiva | Sets or removes these candidates' own message texts in this campaign. | `campaignId*` (number), `messages` (array<object>), `reverts` (array<object>) |
| `campaign_reset_candidate_messages` | destructiva | Deletes candidates' own message texts in this campaign, so they get its default messages. | `campaignId*` (number), `profileId` (string), `allCandidates` (boolean) |
| `campaign_progress` | lectura | What a launched campaign is doing now, why it is waiting and when things will go out. | `campaignId*` (number) |
| `campaign_candidate_status` | lectura | Who in a campaign is waiting, why, and when they will be contacted. | `campaignId*` (number), `status` (array<string>), `page` (integer), `limit` (integer) |
| `campaign_add_shortlists` | destructiva | Links these shortlists to the campaign, which contacts their candidates once it is running. | `campaignId*` (number), `shortlistIds*` (array<number>) |
| `campaign_share` | destructiva | Sets who can see this campaign, replacing its current visibility and teammates. | `campaignId*` (number), `visibility*` (enum), `memberIds` (array<integer>) |
| `campaign_remove_shortlists` | destructiva | Unlinks these shortlists from the campaign and stops their candidates in it. | `campaignId*` (number), `shortlistIds*` (array<number>) |
| `campaign_pause_resume` | destructiva | Pauses, resumes, finishes or reactivates this campaign, stopping or restarting its messages to candidates. | `campaignId*` (number), `action*` (enum) |
| `campaign_priority_get` | lectura | The recruiter's active sequences in priority order, first = sent first when they share a sending account. | — |
| `campaign_priority_set` | destructiva | Replaces the priority order of your active campaigns. | `orderedCampaignIds*` (array<integer>) |

## `profile_*` (5)

| Herramienta | Tipo | Qué hace (primera frase de su descripción) | Parámetros |
|---|---|---|---|
| `profile_get` | lectura | Get full candidate profile including experience, education, skills, ATS data, shortlists, and contact info. | `profileId*` (string) |
| `profile_details` | lectura | Get a paginated list of one type of profile detail. | `profileId*` (string), `detail*` (enum), `limit` (number), `offset` (number) |
| `profile_audiences` | lectura | Get campaign audiences for a specific profile. | `profileId*` (string), `limit` (number), `offset` (number) |
| `profile_notes` | lectura | Get the notes the recruiter team has written about a candidate, most recently updated first. | `profileId*` (string), `limit` (integer), `offset` (integer) |
| `profile_note_create` | escritura | Adds a note about this candidate that your whole team can see. | `profileId*` (string), `subject*` (string), `note*` (string) |

## `contact_*` (3)

| Herramienta | Tipo | Qué hace (primera frase de su descripción) | Parámetros |
|---|---|---|---|
| `contact_create` | destructiva | Sends this candidate a contact request on LinkedIn or by email. | `profileId*` (string), `message*` (string), `provider*` (string) |
| `contact_reveal` | escritura | Reveals this contact detail of the candidate to your company, charging for it when your company does not have it yet. | `profileId*` (string), `detail*` (enum), `confirmed` (boolean) |
| `contact_reveal_status` | lectura | Get the outcome of a contact reveal started with contact_reveal: SEARCHING (still running — call again later), FOUND (with the value), NOT_FOUND (with the date it can be searched again) or FAILED. | `requestId*` (integer) |

## `conversation_*` (8)

| Herramienta | Tipo | Qué hace (primera frase de su descripción) | Parámetros |
|---|---|---|---|
| `conversation_list` | lectura | List the recruiter's inbox conversations, newest activity first, with the same filters as the web inbox. totalCount is the inbox total, not the page size. isOpenToWork is true when the person's LinkedIn profile carried… | `search` (string), `onlyUnread` (boolean), `campaignIds` (array<number>), `provider` (enum), `senderRepresentativeId` (number), `profileId` (string), `limit` (number), `offset` (number) |
| `conversation_get` | lectura | Get one inbox conversation: the candidate, the owner and each channel with its unread count and last message. isOpenToWork is true when the person's LinkedIn profile carried the open-to-work badge in the latest data Nov… | `conversationId*` (number), `senderRepresentativeId` (number) |
| `conversation_messages` | escritura | Marks this conversation as read, in Nova and, on your own LinkedIn account, on LinkedIn too. | `conversationId*` (number), `provider*` (enum), `threadId` (string), `limit` (number), `offset` (number) |
| `conversation_threads` | lectura | List the email threads of a conversation, with subject and unread count. | `conversationId*` (number), `limit` (number), `offset` (number) |
| `conversation_send_message` | destructiva | Sends this message to the candidate from the account that holds the conversation. | `conversationId*` (number), `provider*` (enum), `message*` (string), `threadId` (string) |
| `conversation_edit_message` | destructiva | Changes the text of a message the candidate has already received. | `conversationId*` (number), `provider*` (enum), `messageId*` (string), `message*` (string) |
| `conversation_delete_message` | destructiva | Deletes this sent message, unsending it on LinkedIn. | `conversationId*` (number), `provider*` (enum), `messageId*` (string) |
| `conversation_mark_unread` | escritura | Marks this conversation as unread, in Nova and, on your own LinkedIn account, on LinkedIn too. | `conversationId*` (number), `provider*` (enum) |

## `provider_*` (3)

| Herramienta | Tipo | Qué hace (primera frase de su descripción) | Parámetros |
|---|---|---|---|
| `provider_list` | lectura | List connected providers and their status. | — |
| `provider_connect` | escritura | Starts connecting this LinkedIn or email account to Nova. | `provider*` (string) |
| `provider_disconnect` | destructiva | Disconnects this account from Nova, so your campaigns stop sending through it. | `provider*` (string) |

## `ats_*` (49)

| Herramienta | Tipo | Qué hace (primera frase de su descripción) | Parámetros |
|---|---|---|---|
| `ats_list_accounts` | lectura | List ATS account connections | — |
| `ats_get_account` | lectura | Get ATS account details | `accountId*` (number) |
| `ats_job_list` | lectura | List ATS jobs with optional filters and pagination | `search` (string), `status` (enum), `projectIds` (array<number>), `departments` (array<string>), `withoutDepartment` (boolean), `includeArchived` (boolean), `limit` (number), `offset` (number) |
| `ats_job_get` | lectura | Get ATS job details, including its pipeline phases | `jobId*` (number) |
| `ats_job_create` | escritura | Creates a draft job in your ATS. | `atsProjectId*` (number), `title*` (string), `workType` (enum), `attendanceModel` (enum), `anyLocation` (boolean), `locations` (array<string>), `departments` (array<string>), `salary` (object), `description` (string), `jdFileUrl` (string), `pipelineTemplateId` (number) |
| `ats_job_update` | destructiva | Changes this job, and an open job's public page shows the changes at once. | `jobId*` (number), `atsProjectId` (number), `title` (string), `workType` (string/null), `attendanceModel` (string/null), `anyLocation` (boolean), `locations` (array<string>), `departments` (array<string>), `salary` (object), `description` (string), `unlisted` (boolean), `jdFileUrl` (string) |
| `ats_job_transition` | destructiva | Publishes, closes, reopens, archives or unarchives this job, which changes whether it is public and can pause its sequences. | `jobId*` (number), `action*` (enum) |
| `ats_job_phase_add` | escritura | Adds a stage to this job's pipeline. | `jobId*` (number), `name` (string) |
| `ats_job_notifications` | lectura | List the recruiter's job notifications, the applications part of the notifications bell in Nova Recruiter (the Sales part is crm_notifications): their own ATS jobs whose candidates applied themselves, latest application… | — |
| `ats_job_notifications_mark_read` | escritura | Marks all your job notifications as read. | `until` (string) |
| `ats_project_list` | lectura | List ATS projects with optional filters and pagination. | `search` (string), `limit` (number), `offset` (number) |
| `ats_project_create` | escritura | Creates a company record in your ATS. | `name*` (string), `companyKey` (string/null), `companyName` (string), `companySource` (enum) |
| `ats_pipeline_summary` | lectura | The default tool for a pipeline question — answers "how's the pipeline?" or "how many are in phase 2?" with per-column application counts in one cheap call. | `jobId*` (number), `substatus` (array<string>) |
| `ats_pipeline_get` | lectura | Get an ATS job's kanban pipeline, with each column's application cards. | `jobId*` (number), `substatus` (array<string>), `sort` (enum), `phaseId` (number) |
| `ats_application_transition` | destructiva | Moves this candidate's application, and sends the rejection email when one is included. | `applicationId*` (number), `status*` (enum), `substatus*` (enum), `phaseId` (number), `reason` (string), `notes` (string), `rejectionEmail` (object) |
| `ats_application_bulk_transition` | destructiva | Moves these candidates' applications, and sends the rejection emails when they are included. | `applicationIds*` (array<number>), `status*` (enum), `substatus*` (enum), `phaseId` (number), `reason` (string), `notes` (string), `rejectionEmail` (object) |
| `ats_application_stop_sequences` | destructiva | Stops these candidates in these sequences, so they get nothing more from them. | `applicationIds*` (array<integer>), `campaignIds*` (array<integer>) |
| `ats_rejection_email_senders` | lectura | Who a rejection email can be sent from: the recruiter and the teammates who share their account. canSend is false for anyone without a connected email mailbox. | — |
| `ats_rejection_email_preview` | lectura | Step one of rejecting candidates WITH an email, and the only way to get one sent: resolves the rejection template for these candidates and returns the sender, who will and will not receive it (no address, or already tol… | `applicationIds*` (array<number>), `templateId` (number), `language` (enum), `senderRepresentativeId` (number), `subject` (string), `body` (string) |
| `ats_analytics_summary` | lectura | Get the ATS analytics numbers for a job or for the whole account: headline counts, funnel, exits and their reasons, rates and times. | `jobId` (number), `ownerId` (number), `projectId` (number), `templateId` (number), `origin` (enum), `average` (enum), `from` (string), `to` (string) |
| `ats_analytics_breakdown` | lectura | Get the ATS analytics numbers grouped by month, origin, owner, company (PROJECT), job, or owner and month (OWNER_MONTH). | `by*` (enum), `jobId` (number), `ownerId` (number), `projectId` (number), `templateId` (number), `origin` (enum), `average` (enum), `from` (string), `to` (string), `limit` (integer), `offset` (integer) |
| `ats_analytics_history` | lectura | List the status changes, newest first, of one application or of the applications of the account, a job, a company or an owner, optionally between two dates. | `applicationId` (number), `jobId` (number), `projectId` (number), `ownerId` (number), `from` (string), `to` (string), `limit` (number), `offset` (number) |
| `ats_candidate_list` | lectura | List ATS candidates with filters and pagination — the tool for "who is in a job", "who is in a given state" or "which lists/sequences did this person come from". | `search` (string), `jobIds` (array<number>), `projectIds` (array<number>), `status` (enum), `substatuses` (array<string>), `tagIds` (array<number>), `sources` (array<string>), `shortlistIds` (array<number>), `campaignIds` (array<number>), `isOpenToWork` (boolean), `sort` (enum), `order` (enum), `limit` (number), `offset` (number) |
| `ats_candidate_get` | lectura | Get one ATS candidate plus their applications with job context — the forward direction of "which jobs is this candidate in?", and the best single call for where a person stands across every pipeline. | `candidateId*` (number) |
| `ats_candidate_duplicates` | lectura | List the possible duplicates of an ATS candidate: the other candidates of the workspace sharing its email, LinkedIn URL or full name (accents, case and repeated spaces ignored). | `candidateId*` (number) |
| `ats_candidate_merge_preview` | lectura | Step one of merging two ATS candidates, and the only way to get the confirmationToken ats_candidate_merge requires. | `keptCandidateId*` (number), `deletedCandidateId*` (number) |
| `ats_candidate_merge` | destructiva | Merges these two candidates into one and deletes the other, which cannot be undone. | `keptCandidateId*` (number), `deletedCandidateId*` (number), `fields` (object), `keptApplicationIds*` (array<number>), `confirmationToken*` (string) |
| `ats_candidate_create` | destructiva | Creates this candidate, or overwrites the details of an existing one with the same email or LinkedIn URL. | `fullName*` (string), `firstName` (string), `lastName` (string), `email` (string), `phone` (string), `linkedinUrl` (string), `githubUrl` (string), `portfolioUrl` (string), `personalSiteUrl` (string), `cvFileUrl` (string) |
| `ats_candidate_import` | destructiva | Creates these candidates from the CSV, overwriting the details of existing ones with the same email or LinkedIn URL. | `csv*` (string) |
| `ats_candidate_add_to_job` | destructiva | Adds these candidates to this job's pipeline, creating them or updating the records of the same people. | `jobId*` (number), `source*` (enum), `candidate` (object), `candidateIds` (array<number>), `urls` (array<string>), `csv` (string), `sourceRef` (number), `columnTarget` (object) |
| `ats_candidate_notes` | lectura | Get the notes the recruiter team has written about an ATS candidate, most recently created first. | `candidateId*` (number), `limit` (integer), `offset` (integer) |
| `ats_candidate_note_create` | escritura | Adds a note about this candidate that your whole team can see. | `candidateId*` (number), `subject*` (string), `body` (string) |
| `ats_candidate_note_update` | escritura | Changes this note, which your whole team can see. | `candidateId*` (number), `noteId*` (number), `subject` (string), `body` (string) |
| `ats_candidate_note_delete` | destructiva | Deletes this note for good. | `candidateId*` (number), `noteId*` (number) |
| `ats_candidate_file_upload` | escritura | Attaches this file to the candidate in your ATS. | `candidateId*` (number), `content*` (string), `name*` (string), `source` (enum), `atsApplicationId` (number), `atsJobPhaseId` (number), `atsCandidateCallId` (number) |
| `ats_candidate_tags` | lectura | List the client's ATS candidate tag vocabulary, alphabetically by name. | `limit` (integer), `offset` (integer) |
| `ats_candidate_tags_assign` | escritura | Tags these candidates, creating any tag that does not exist yet. | `candidateIds*` (array<number>), `tagIds` (array<number>), `tagNames` (array<string>) |
| `ats_email_template_list` | lectura | List the workspace's email templates — the wording a recruiter picks when rejecting candidates in Nova with the rejection email switched on. | — |
| `ats_email_template_get` | lectura | Get an email template with the subject and body of every language it is written in | `templateId*` (number) |
| `ats_email_template_create` | escritura | Creates a new email template. | `name*` (string), `transitionType*` (enum), `isDefault` (boolean), `bodies*` (array<object>) |
| `ats_email_template_update` | destructiva | Changes this email template, replacing all its languages when new texts are given. | `templateId*` (number), `name` (string), `transitionType` (enum), `isDefault` (boolean), `bodies` (array<object>) |
| `ats_email_template_duplicate` | escritura | Creates a copy of this email template. | `templateId*` (number) |
| `ats_email_template_delete` | destructiva | Deletes this email template for good. | `templateId*` (number) |
| `ats_pipeline_template_list` | escritura | Creates Nova's default pipeline template the first time it runs in a workspace that has none. | `includeArchived` (boolean) |
| `ats_pipeline_template_create` | escritura | Creates a new pipeline template. | `name*` (string), `fromTemplateId` (number), `stages` (array<object>) |
| `ats_pipeline_template_update` | destructiva | Changes this pipeline template, replacing all its stages when new ones are given. | `templateId*` (number), `name` (string), `stages` (array<object>), `isDefault` (boolean) |
| `ats_pipeline_template_archive` | escritura | Archives this pipeline template so new jobs can no longer use it. | `templateId*` (number) |
| `ats_pipeline_template_unarchive` | escritura | Makes this archived pipeline template available for new jobs again. | `templateId*` (number) |
| `ats_pipeline_template_delete` | destructiva | Deletes this pipeline template for good. | `templateId*` (number) |

## `candidate_*` (2)

| Herramienta | Tipo | Qué hace (primera frase de su descripción) | Parámetros |
|---|---|---|---|
| `candidate_blacklist` | destructiva | Blacklists this candidate for your whole team, closing their open applications and stopping them in every sequence. | `profileId` (string), `candidateId` (number), `reason*` (enum), `details` (string) |
| `candidate_blacklist_remove` | destructiva | Removes this candidate from your team's blacklist and erases the reason given for it. | `profileId` (string), `candidateId` (number) |

## `crm_*` (39)

| Herramienta | Tipo | Qué hace (primera frase de su descripción) | Parámetros |
|---|---|---|---|
| `crm_presets` | lectura | CRM / Sales presets: deal stages with their probabilities, contact statuses, loss reasons, product models (and which are fee models), deal types, lead sources, currencies, meeting and activity types, relationships, stal… | — |
| `crm_company_list` | lectura | List CRM / Sales companies (the Sales area's Companies list) with their relationship, open value, open and total deals and jobs, and last activity. | `search` (string), `includeArchived` (boolean), `relationships` (array<string>), `ownerIds` (array<integer>), `industries` (array<string>), `countries` (array<string>), `sort` (enum), `order` (enum), `limit` (integer), `offset` (integer) |
| `crm_company_get` | lectura | Get a CRM / Sales company page: the record, its figures, its creator and its contacts. | `companyId*` (integer) |
| `crm_company_create` | escritura | Creates this company in your CRM and ATS, with any new contacts given. | `companyName` (string/null), `name` (string/null), `description` (string), `website` (string/null), `industry` (string/null), `companySize` (string/null), `country` (string/null), `leadSource` (string/null), `linkedinCompanyId` (string/null), `confidential` (boolean), `ownerIds` (array<integer>), `contactIds` (array<integer>), `newContacts` (array<object>) |
| `crm_company_update` | destructiva | Changes this company's details, replacing its owners when new ones are given. | `companyId*` (integer), `companyName` (string/null), `name` (string/null), `description` (string), `website` (string/null), `industry` (string/null), `companySize` (string/null), `country` (string/null), `leadSource` (string/null), `linkedinCompanyId` (string/null), `confidential` (boolean), `ownerIds` (array<integer>) |
| `crm_company_archive_preview` | lectura | Preview archiving a CRM / Sales company: whether it is blocked (open deals, open or draft ATS jobs) and what would go with it (closed deals, contacts who work with no other live company) and which contacts stay. | `companyId*` (integer) |
| `crm_company_archive` | escritura | Archives this company with its closed deals and, unless told otherwise, its contacts. | `companyId*` (integer), `archiveContacts` (boolean) |
| `crm_company_unarchive` | escritura | Restores this archived company and what was archived with it. | `companyId*` (integer) |
| `crm_contact_list` | lectura | List CRM / Sales contacts with their main company, companies and open and total deals. | `search` (string), `includeArchived` (boolean), `atsProjectIds` (array<integer>), `statuses` (array<string>), `sort` (enum), `order` (enum), `limit` (integer), `offset` (integer) |
| `crm_contact_get` | lectura | Get a CRM / Sales contact. | `contactId*` (integer) |
| `crm_contact_check_keys` | lectura | Check an email and / or a LinkedIn URL for a CRM / Sales contact before creating or editing one: says whether each is valid and which contact (archived ones included) already uses it. | `email` (string), `linkedinUrl` (string), `excludeId` (integer) |
| `crm_contact_create` | escritura | Creates this contact in your CRM without contacting them. | `firstName` (string), `lastName` (string), `jobTitle` (string), `phone` (string), `email` (string/null), `linkedinUrl` (string/null), `photoUrl` (string/null), `status` (enum), `companyIds` (array<integer>) |
| `crm_contact_update` | destructiva | Changes this contact's details, replacing their companies when new ones are given. | `contactId*` (integer), `firstName` (string), `lastName` (string), `jobTitle` (string), `phone` (string), `email` (string/null), `linkedinUrl` (string/null), `photoUrl` (string/null), `status` (enum), `companyIds` (array<integer>) |
| `crm_contact_archive` | escritura | Archives this contact. | `contactId*` (integer) |
| `crm_contact_unarchive` | escritura | Restores this archived contact. | `contactId*` (integer) |
| `crm_deal_list` | lectura | List CRM / Sales deals with company, owner, stage or outcome, days in stage and stall state, probability, value and weighted value, estimated close, next planned activity and contacts, plus the totals of the whole filte… | `search` (string), `includeArchived` (boolean), `atsProjectIds` (array<integer>), `ownerIds` (array<integer>), `stages` (array<string>), `crmContactId` (integer), `sort` (enum), `order` (enum), `limit` (integer), `offset` (integer) |
| `crm_deal_get` | lectura | Get a CRM / Sales deal with its products and contacts. | `dealId*` (integer) |
| `crm_deal_create` | escritura | Creates a deal in your CRM, owned by you. | `atsProjectId*` (integer), `stage` (enum), `name*` (string), `currency` (string/null), `dealType` (string/null), `leadSource` (string/null), `estimatedCloseDate` (string/null), `contactIds*` (array<integer>), `products` (array<object>) |
| `crm_deal_update` | destructiva | Changes this deal, replacing its contacts or products when new ones are given. | `dealId*` (integer), `name` (string), `currency` (string/null), `dealType` (string/null), `leadSource` (string/null), `estimatedCloseDate` (string/null), `contactIds` (array<integer>), `ownerId` (integer), `products` (array<object>) |
| `crm_deal_move_stage` | escritura | Moves this deal to another stage. | `dealId*` (integer), `stage*` (enum) |
| `crm_deal_close` | destructiva | Closes this deal as won or lost and, when asked to, deletes its planned activities for good. | `dealId*` (integer), `outcome*` (enum), `lossReason` (string/null), `notes` (string), `deletePlannedActivities` (boolean) |
| `crm_deal_reopen` | escritura | Reopens this closed deal at the stage it had. | `dealId*` (integer) |
| `crm_deal_archive` | escritura | Archives this closed deal. | `dealId*` (integer) |
| `crm_deal_unarchive` | escritura | Restores this archived deal. | `dealId*` (integer) |
| `crm_deal_product_add` | escritura | Adds a product to this deal and recomputes its value. | `dealId*` (integer), `model*` (enum), `description` (string), `salary` (number/null), `feePercent` (number/null), `amount` (number) |
| `crm_deal_product_update` | escritura | Changes a product of this deal and recomputes its value. | `dealId*` (integer), `productId*` (integer), `model` (enum), `description` (string), `salary` (number/null), `feePercent` (number/null), `amount` (number) |
| `crm_deal_product_delete` | destructiva | Deletes a product from this deal and recomputes its value. | `dealId*` (integer), `productId*` (integer) |
| `crm_activity_list` | lectura | List CRM / Sales activity entries (emails, calls, meetings, proposals, notes, files), most recent first. | `atsProjectId` (integer), `crmContactId` (integer), `crmDealId` (integer), `types` (array<string>), `assigneeIds` (array<integer>), `planned` (boolean), `limit` (integer), `offset` (integer) |
| `crm_feed` | lectura | Get the CRM / Sales feed of one company, contact or deal (pass exactly one id): its activity entries, plus a deal's stage and owner change lines. | `atsProjectId` (integer), `crmContactId` (integer), `crmDealId` (integer), `limit` (integer), `offset` (integer) |
| `crm_activity_log` | escritura | Logs this activity in your CRM, without sending anything to anyone. | `type*` (enum), `atsProjectId` (integer/null), `crmDealId` (integer/null), `assigneeId` (integer), `meetingType` (string/null), `occurredOn` (string), `occurredAtTime` (string/null), `done` (boolean), `notes` (string), `contactIds` (array<integer>), `fileTokens` (array<string>) |
| `crm_activity_update` | destructiva | Changes this activity entry, replacing its contacts and dropping the files not kept when those are given. | `activityId*` (integer), `atsProjectId` (integer/null), `crmDealId` (integer/null), `assigneeId` (integer), `meetingType` (string/null), `occurredOn` (string), `occurredAtTime` (string/null), `done` (boolean), `notes` (string), `contactIds` (array<integer>), `fileTokens` (array<string>), `keepFileIds` (array<integer>) |
| `crm_activity_mark_done` | escritura | Marks this activity as done or not done. | `activityId*` (integer), `done*` (boolean) |
| `crm_activity_delete` | destructiva | Deletes this activity entry for good. | `activityId*` (integer) |
| `crm_activity_file_upload` | escritura | Uploads this file to Nova so an activity entry can attach it. | `content*` (string), `name*` (string) |
| `crm_tasks` | lectura | List CRM / Sales tasks (TODO entries and planned interactions) as the Tasks page shows them: pending ones with their due bucket (OVERDUE, TODAY, TOMORROW, THIS_WEEK, LATER), those completed in the last 7 days, the deals… | `assigneeIds` (array<integer>) |
| `crm_deal_attention_hide` | escritura | Hides these deals from your own Needs attention list for a week. | `dealIds*` (array<integer>) |
| `crm_deal_attention_unhide` | escritura | Shows these deals in your own Needs attention list again. | `dealIds*` (array<integer>) |
| `crm_notifications` | lectura | List the recruiter's own CRM / Sales notifications of the last 30 days, newest first: tasks due or assigned to them and deals of theirs that stalled or reached their estimated close, only the types they have In Nova. is… | — |
| `crm_notifications_mark_read` | escritura | Marks your CRM notifications as read. | `until` (string) |

## `company_*` (11)

| Herramienta | Tipo | Qué hace (primera frase de su descripción) | Parámetros |
|---|---|---|---|
| `company_context_list` | lectura | List the workspace’s company contexts — what Nova knows about the company a recruiter hires for (identity, value proposition, tone…), used to ground searches and outreach. | — |
| `company_context_get` | lectura | Get a company context with every field. | `contextId*` (integer) |
| `company_context_create` | escritura | Creates a new company context. | `name*` (string), `companyName` (string), `identity` (string), `valueProp` (string), `voice` (string), `differentiators` (string), `benefits` (string), `competitors` (array<string>), `subindustries` (array<string>), `locations` (array<string>), `website` (string), `logoUrl` (string), `language` (string), `tone` (enum), `customTone` (string), `businessModel` (string), `companySize` (string), `fundingStage` (string) |
| `company_context_update` | destructiva | Changes these fields of the company context, replacing any list that is given. | `contextId*` (integer), `name` (string), `companyName` (string), `identity` (string), `valueProp` (string), `voice` (string), `differentiators` (string), `benefits` (string), `competitors` (array<string>), `subindustries` (array<string>), `locations` (array<string>), `website` (string), `logoUrl` (string), `language` (string), `tone` (enum), `customTone` (string), `businessModel` (string), `companySize` (string), `fundingStage` (string) |
| `company_context_autofill` | destructiva | Researches the company on the web and overwrites this company context with what it finds. | `contextId*` (integer), `companyName*` (string), `websiteUrl` (string) |
| `company_context_duplicate` | escritura | Creates a copy of this company context. | `contextId*` (integer) |
| `company_context_delete` | destructiva | Deletes this company context for good. | `contextId*` (integer) |
| `company_context_off_limits_list` | lectura | List a company context’s off-limits companies. | `contextId*` (integer) |
| `company_context_off_limits_add` | escritura | Adds this company to the context's off-limits list. | `contextId*` (integer), `companyName*` (string), `linkedinCompanyId` (integer), `companyLinkedinUrl` (string) |
| `company_context_off_limits_remove` | destructiva | Removes this company from the context's off-limits list. | `offLimitsId*` (integer) |
| `company_profile_get` | lectura | Read a company's public profile as Nova shows it: name, LinkedIn page, followers, website, tagline, industries, business models, size, country, founding year, funding stage, description and specialties. | `company*` (string) |

## `taxonomy_*` (1)

| Herramienta | Tipo | Qué hace (primera frase de su descripción) | Parámetros |
|---|---|---|---|
| `taxonomy_get` | lectura | Get taxonomy values (locations, roles, companies, industries, languages, fields of study, degree types, institutions, keywords) by path, optionally filtered by name | `path*` (string), `search` (string), `limit` (integer) |

## `agent_*` (1)

| Herramienta | Tipo | Qué hace (primera frase de su descripción) | Parámetros |
|---|---|---|---|
| `agent_search_criteria` | escritura | Saves your instruction to a draft search, creating the search on the first call. | `message*` (string), `searchId` (number), `currentFilter` (object) |

## `credits_*` (1)

| Herramienta | Tipo | Qué hace (primera frase de su descripción) | Parámetros |
|---|---|---|---|
| `credits_get` | lectura | Get the recruiter's remaining outreach credits. | — |

## `teammate_*` (1)

| Herramienta | Tipo | Qué hace (primera frase de su descripción) | Parámetros |
|---|---|---|---|
| `teammate_search` | lectura | Find the active teammates of the recruiter by name and get their ids, to share a list, campaign or search with them (memberIds of shortlist_share, campaign_share, search_share and campaign_create). | `name` (string) |
