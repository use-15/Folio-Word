import type { JSONContent } from '@tiptap/react';
import { DEFAULT_WELCOME_CONTENT } from '../types/editor';

export interface DocumentTemplate {
  id: string;
  name: string;
  category: string;
  description: string;
  title: string;
  content: JSONContent;
}

export const DOCUMENT_TEMPLATES: DocumentTemplate[] = [
  {
    id: 'blank',
    name: 'Blank Document',
    category: 'General',
    description: 'Clean white page ready to write.',
    title: 'Untitled Document',
    content: {
      type: 'doc',
      content: [{ type: 'paragraph', attrs: { textAlign: 'left' } }],
    },
  },
  {
    id: 'welcome',
    name: 'Folio Feature Guide',
    category: 'Overview',
    description: 'Interactive tour with table, checklist, and callout.',
    title: 'Folio Complete Writing Studio',
    content: DEFAULT_WELCOME_CONTENT,
  },
  {
    id: 'meeting-notes',
    name: 'Meeting Notes',
    category: 'Work',
    description: 'Agenda, attendees table, decisions, and action items.',
    title: 'Weekly Product Sync Notes',
    content: {
      type: 'doc',
      content: [
        { type: 'heading', attrs: { level: 1 }, content: [{ type: 'text', text: 'Weekly Product Sync' }] },
        {
          type: 'paragraph',
          content: [
            { type: 'text', marks: [{ type: 'bold' }], text: 'Date: ' },
            { type: 'text', text: new Date().toLocaleDateString() },
            { type: 'text', text: '  ·  ' },
            { type: 'text', marks: [{ type: 'bold' }], text: 'Location: ' },
            { type: 'text', text: 'Conference Room B / Video Call' },
          ],
        },
        { type: 'heading', attrs: { level: 2 }, content: [{ type: 'text', text: 'Attendees' }] },
        {
          type: 'table',
          content: [
            {
              type: 'tableRow',
              content: [
                { type: 'tableHeader', content: [{ type: 'paragraph', content: [{ type: 'text', marks: [{ type: 'bold' }], text: 'Name' }] }] },
                { type: 'tableHeader', content: [{ type: 'paragraph', content: [{ type: 'text', marks: [{ type: 'bold' }], text: 'Role' }] }] },
                { type: 'tableHeader', content: [{ type: 'paragraph', content: [{ type: 'text', marks: [{ type: 'bold' }], text: 'Focus Area' }] }] },
              ],
            },
            {
              type: 'tableRow',
              content: [
                { type: 'tableCell', content: [{ type: 'paragraph', content: [{ type: 'text', text: 'Maya Lin' }] }] },
                { type: 'tableCell', content: [{ type: 'paragraph', content: [{ type: 'text', text: 'Product Lead' }] }] },
                { type: 'tableCell', content: [{ type: 'paragraph', content: [{ type: 'text', text: 'Q3 Roadmap' }] }] },
              ],
            },
            {
              type: 'tableRow',
              content: [
                { type: 'tableCell', content: [{ type: 'paragraph', content: [{ type: 'text', text: 'David Okafor' }] }] },
                { type: 'tableCell', content: [{ type: 'paragraph', content: [{ type: 'text', text: 'Engineering' }] }] },
                { type: 'tableCell', content: [{ type: 'paragraph', content: [{ type: 'text', text: 'Mobile Editor' }] }] },
              ],
            },
          ],
        },
        { type: 'heading', attrs: { level: 2 }, content: [{ type: 'text', text: 'Key Decisions' }] },
        {
          type: 'bulletList',
          content: [
            { type: 'listItem', content: [{ type: 'paragraph', content: [{ type: 'text', text: 'Ship mobile bottom formatting toolbar ahead of beta launch.' }] }] },
            { type: 'listItem', content: [{ type: 'paragraph', content: [{ type: 'text', text: 'Keep documents local-first with clean DOCX and PDF export.' }] }] },
          ],
        },
        { type: 'heading', attrs: { level: 2 }, content: [{ type: 'text', text: 'Action Items' }] },
        {
          type: 'taskList',
          content: [
            { type: 'taskItem', attrs: { checked: false }, content: [{ type: 'paragraph', content: [{ type: 'text', text: 'Finalize print stylesheet margins for Letter and A4.' }] }] },
            { type: 'taskItem', attrs: { checked: false }, content: [{ type: 'paragraph', content: [{ type: 'text', text: 'Share updated release notes with design team.' }] }] },
          ],
        },
      ],
    },
  },
  {
    id: 'resume',
    name: 'Modern Resume',
    category: 'Career',
    description: 'Clean single-page CV with summary, experience, and skills.',
    title: 'Alex Rivera — Resume',
    content: {
      type: 'doc',
      content: [
        { type: 'heading', attrs: { level: 1 }, content: [{ type: 'text', text: 'Alex Rivera' }] },
        {
          type: 'paragraph',
          content: [{ type: 'text', marks: [{ type: 'italic' }], text: 'Senior Product Designer · Seattle, WA · alex@example.com · portfolio.example' }],
        },
        { type: 'horizontalRule' },
        { type: 'heading', attrs: { level: 2 }, content: [{ type: 'text', text: 'Summary' }] },
        {
          type: 'paragraph',
          content: [{ type: 'text', text: 'Product designer with 7+ years building calm, high-speed productivity tools across web and mobile. Focused on typography, accessibility, and resilient design systems.' }],
        },
        { type: 'heading', attrs: { level: 2 }, content: [{ type: 'text', text: 'Experience' }] },
        {
          type: 'paragraph',
          content: [
            { type: 'text', marks: [{ type: 'bold' }], text: 'Staff Designer — Northstar Software' },
            { type: 'text', text: '  (2023 – Present)' },
          ],
        },
        {
          type: 'bulletList',
          content: [
            { type: 'listItem', content: [{ type: 'paragraph', content: [{ type: 'text', text: 'Led redesign of the core document studio, lifting mobile retention by 34%.' }] }] },
            { type: 'listItem', content: [{ type: 'paragraph', content: [{ type: 'text', text: 'Established accessible component standards across 6 engineering squads.' }] }] },
          ],
        },
        {
          type: 'paragraph',
          content: [
            { type: 'text', marks: [{ type: 'bold' }], text: 'Senior Product Designer — Alder Labs' },
            { type: 'text', text: '  (2019 – 2023)' },
          ],
        },
        {
          type: 'bulletList',
          content: [
            { type: 'listItem', content: [{ type: 'paragraph', content: [{ type: 'text', text: 'Designed real-time table editing and print export workflows used by 120k teams.' }] }] },
          ],
        },
        { type: 'heading', attrs: { level: 2 }, content: [{ type: 'text', text: 'Education & Skills' }] },
        {
          type: 'paragraph',
          content: [{ type: 'text', text: 'B.A. Interaction Design, University of Washington · Design Systems, Prototyping, Accessibility, Typography, Frontend HTML/CSS.' }],
        },
      ],
    },
  },
  {
    id: 'business-letter',
    name: 'Business Letter',
    category: 'Formal',
    description: 'Formal correspondence with header address and sign-off.',
    title: 'Client Proposal Letter',
    content: {
      type: 'doc',
      content: [
        { type: 'paragraph', content: [{ type: 'text', marks: [{ type: 'bold' }], text: 'Studio Halcyon' }] },
        { type: 'paragraph', content: [{ type: 'text', text: '420 Pine Street, Suite 310\nSan Francisco, CA 94104' }] },
        { type: 'paragraph', content: [{ type: 'text', text: new Date().toLocaleDateString() }] },
        { type: 'horizontalRule' },
        { type: 'paragraph', content: [{ type: 'text', text: 'Dear Ms. Bennett,' }] },
        {
          type: 'paragraph',
          content: [{ type: 'text', text: 'Thank you for meeting with us to discuss your upcoming documentation platform. Following our conversation, we have prepared a clear scope covering editorial workflows, responsive mobile reading, and print-ready exports.' }],
        },
        {
          type: 'paragraph',
          content: [{ type: 'text', text: 'We recommend a six-week delivery schedule with weekly check-ins so your team can review each milestone directly in the browser. Please let us know a convenient time next week to finalize next steps.' }],
        },
        { type: 'paragraph', content: [{ type: 'text', text: 'Warm regards,' }] },
        { type: 'paragraph', content: [{ type: 'text', marks: [{ type: 'bold' }], text: 'Jordan Patel\nManaging Partner' }] },
      ],
    },
  },
  {
    id: 'project-brief',
    name: 'Project Brief',
    category: 'Planning',
    description: 'Goals, milestones table, risks, and launch checklist.',
    title: 'Project Brief — Q4 Launch',
    content: {
      type: 'doc',
      content: [
        { type: 'heading', attrs: { level: 1 }, content: [{ type: 'text', text: 'Project Brief: Q4 Release' }] },
        {
          type: 'callout',
          content: [{ type: 'paragraph', content: [{ type: 'text', marks: [{ type: 'bold' }], text: 'Objective: ' }, { type: 'text', text: 'Deliver a fast, accessible browser authoring tool supporting rich formatting, tables, proofreading, and DOCX/PDF exports.' }] }],
        },
        { type: 'heading', attrs: { level: 2 }, content: [{ type: 'text', text: 'Milestones' }] },
        {
          type: 'table',
          content: [
            {
              type: 'tableRow',
              content: [
                { type: 'tableHeader', content: [{ type: 'paragraph', content: [{ type: 'text', marks: [{ type: 'bold' }], text: 'Phase' }] }] },
                { type: 'tableHeader', content: [{ type: 'paragraph', content: [{ type: 'text', marks: [{ type: 'bold' }], text: 'Deliverable' }] }] },
                { type: 'tableHeader', content: [{ type: 'paragraph', content: [{ type: 'text', marks: [{ type: 'bold' }], text: 'Status' }] }] },
              ],
            },
            {
              type: 'tableRow',
              content: [
                { type: 'tableCell', content: [{ type: 'paragraph', content: [{ type: 'text', text: 'Week 1' }] }] },
                { type: 'tableCell', content: [{ type: 'paragraph', content: [{ type: 'text', text: 'Rich text core & mobile bar' }] }] },
                { type: 'tableCell', content: [{ type: 'paragraph', content: [{ type: 'text', text: 'Complete' }] }] },
              ],
            },
            {
              type: 'tableRow',
              content: [
                { type: 'tableCell', content: [{ type: 'paragraph', content: [{ type: 'text', text: 'Week 2' }] }] },
                { type: 'tableCell', content: [{ type: 'paragraph', content: [{ type: 'text', text: 'Tables, layout & headers' }] }] },
                { type: 'tableCell', content: [{ type: 'paragraph', content: [{ type: 'text', text: 'In progress' }] }] },
              ],
            },
            {
              type: 'tableRow',
              content: [
                { type: 'tableCell', content: [{ type: 'paragraph', content: [{ type: 'text', text: 'Week 3' }] }] },
                { type: 'tableCell', content: [{ type: 'paragraph', content: [{ type: 'text', text: 'Exports & proofreading' }] }] },
                { type: 'tableCell', content: [{ type: 'paragraph', content: [{ type: 'text', text: 'Planned' }] }] },
              ],
            },
          ],
        },
        { type: 'heading', attrs: { level: 2 }, content: [{ type: 'text', text: 'Risks & Mitigations' }] },
        {
          type: 'bulletList',
          content: [
            { type: 'listItem', content: [{ type: 'paragraph', content: [{ type: 'text', text: 'Large embedded images may fill local storage — advise optimized uploads.' }] }] },
            { type: 'listItem', content: [{ type: 'paragraph', content: [{ type: 'text', text: 'Verify print pagination across Letter and A4 paper sizes.' }] }] },
          ],
        },
      ],
    },
  },
];
