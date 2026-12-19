import React from 'react';
import {
  Button, Checkbox, ColumnChart, Dropdown, Grid, LineChart, Menu, Panel, Progress, Select, StatTile, SunburstChart, Tag,
  TextField, Title,
} from '@nurvus/ui';
import { href } from '../router';
import './Guides.scss';
import './Patterns.scss';
import './ReportsPage.scss';

// 19 Dec 2026 (John, of the test page made to pick the Menu's sizes: "the examples on this page are really nice, if they
// do not exist already, ADD them to NURVUS pages"). The same made-up page, kept: a small team's reports, every part NURVUS's.
const DAYS = 30;
const day = (i) => new Date(Date.UTC(2026, 10, 18 + i)).toISOString().slice(0, 10);
const PEOPLE = [3, 1, 2, 5, 4, 2, 1, 6, 5, 3, 4, 8, 7, 3, 5, 4, 2, 9, 6, 7, 4, 2, 5, 8, 6, 5, 3, 7, 6, 10];
const BOTS = [5, 6, 4, 7, 6, 5, 6, 8, 7, 6, 5, 9, 8, 7, 6, 7, 5, 8, 9, 7, 6, 5, 7, 8, 9, 8, 7, 9, 8, 9];
const OTHERS = [1, 0, 1, 2, 1, 1, 0, 2, 3, 1, 2, 2, 1, 1, 2, 3, 1, 2, 2, 3, 2, 1, 2, 3, 2, 2, 1, 3, 2, 4];
const LINES = Array.from({ length: DAYS }, (_, i) => ({ key: day(i), people: PEOPLE[i], bots: BOTS[i], others: OTHERS[i] }));
const COLUMNS = PEOPLE.map((value, i) => ({ key: day(i), value }));
const SUN = [
  { name: 'Photos', children: [{ name: 'Phone', value: 420 }, { name: 'Camera', value: 260 }] },
  { name: 'Notes', children: [{ name: 'Lists', value: 180 }, { name: 'Text', value: 140 }] },
  { name: 'Files', children: [{ name: 'PDFs', value: 220 }, { name: 'Sheets', value: 90 }] },
  { name: 'Video', children: [{ name: 'Clips', value: 310 }] },
];
const noGo = (to, event) => event.preventDefault();

/** The page itself, drawn in a frame: a side menu, then the tools, the figures, the charts and a to-do list. */
function Reports() {
  const [search, setSearch] = React.useState('Glasgow');
  const [period, setPeriod] = React.useState('30');
  const [done, setDone] = React.useState({ a: true, b: false, c: false });
  const tick = (k) => (on) => setDone((d) => ({ ...d, [k]: on }));
  return (
    <div className="rp-frame" role="region" aria-label="A reports page, drawn">
      <div className="rp-page">
        <div className="rp-side">
          <Title level={ 3 }>Northwind</Title>
          <Menu label="Pages" id="rp-menu" current="#/reports" onNavigate={ noGo } sections={ [
            { title: 'Workspace', items: [
              { label: 'Overview', href: '#/overview' },
              { label: 'Reports', href: '#/reports' },
              { label: 'Customers', href: '#/customers' },
              { label: 'Quarterly planning notes and lists', href: '#/planning' },
            ] },
            { title: 'Settings', items: [
              { label: 'General', href: '#/general' },
              { label: 'Billing', href: '#/billing' },
            ] },
          ] } />
        </div>
        <div className="rp-main">
          <div className="rp-bar">
            <Title level={ 2 }>Reports</Title>
            <div className="rp-tools">
              <TextField label="Search reports" hideLabel type="search" value={ search } onChange={ (e) => setSearch(e.target.value) }
                action={ search ? { icon: 'close', label: 'Clear the search', onClick: () => setSearch('') } : undefined } />
              <Select label="Period" size="medium" value={ period } onChange={ setPeriod } options={ [
                { value: '7', label: 'Last 7 days' }, { value: '30', label: 'Last 30 days' }, { value: '90', label: 'Last 90 days' },
              ] } />
              <Dropdown id="rp-more" label="More" type="secondary" align="end" sections={ [
                { items: [{ label: 'Duplicate', icon: 'copy', onSelect: () => {} }, { label: 'Share', icon: 'share', onSelect: () => {} }] },
                { divider: true, items: [{ label: 'Delete', icon: 'delete', onSelect: () => {} }] },
              ] } />
              <Button type="primary">New Report</Button>
            </div>
          </div>
          <Grid columns={ { base: 1, md: 3 } } gap={ 16 }>
            <StatTile hero label="People" value={ 128 } previous={ 104 } compare="the 30 days before" upIs="good" locale="en-US" />
            <StatTile label="Visits" value={ 171 } previous={ 176 } compare="the 30 days before" upIs="good" locale="en-US" />
            <StatTile label="Read to the end" value={ 41 } format={ (n) => `${n}%` } locale="en-US" />
          </Grid>
          <Panel title="Visits per Day" subtitle="People, bots and others">
            <LineChart label="Visits per day" data={ LINES } locale="en-US" keyName="Day" valueName="Visits"
              series={ [{ dataKey: 'people', name: 'People' }, { dataKey: 'bots', name: 'Bots' }, { dataKey: 'others', name: 'Others' }] } />
          </Panel>
          <div className="rp-two">
            <Panel title="What’s Stored">
              <SunburstChart label="What’s stored" data={ SUN } size={ 260 } centerLabel="Stored" format={ (n) => `${(n / 1000).toFixed(1)} GB` }
                valueLabel={ (n) => `${(n / 1000).toFixed(1)} gigabytes` } locale="en-US" />
            </Panel>
            <Panel title="This Week">
              <div className="rp-stack">
                <Progress label="Uploading photos" percent={ 40 } showValue size="small" />
                <Progress label="Backing up notes" percent={ 72 } showValue />
                <Progress label="Making the yearly report" percent={ 15 } showValue size="large" />
                <Checkbox label="Send the March invoices" checked={ done.a } onChange={ tick('a') } />
                <Checkbox label="Call Sam about the handover" checked={ done.b } onChange={ tick('b') } />
                <Checkbox label="Book the Lisbon trip" checked={ done.c } onChange={ tick('c') } />
                <div className="rp-tags"><Tag tone="success">Done</Tag><Tag tone="warning">Waiting</Tag><Tag tone="danger">Overdue</Tag><Tag tone="info">In progress</Tag></div>
              </div>
            </Panel>
          </div>
          <Panel title="People per Day">
            <ColumnChart label="People per day" data={ COLUMNS } keyName="Day" valueName="People" locale="en-US" />
          </Panel>
        </div>
      </div>
    </div>
  );
}

const c = (name) => href('Components', name);
const v = (name) => href('Visualizations', name);

/** Patterns: a reports page made only of NURVUS parts, and how its pieces fit. */
export default function ReportsPage() {
  return (
    <div className="dx-page gd rp">
      <h1 className="dx-page-title">Reports Page</h1>
      <p className="dx-lede">
        A whole page made only of NURVUS parts: a side menu, a row of tools, three figures, three charts and a short
        to-do list. A small team&apos;s reports, made up. It began as the test page for the Menu&apos;s sizes; John, 19 Dec
        2026: &ldquo;the examples on this page are really nice&rdquo;, so it stays. Try it: search, change the period,
        open More, tick the list, point at the charts.
      </p>

      <h2 className="gd-h2"><span className="gd-n" aria-hidden="true">1</span>The Page</h2>
      <Reports />

      <h2 className="gd-h2"><span className="gd-n" aria-hidden="true">2</span>What It&apos;s Made Of</h2>
      <ul className="gd-list">
        <li><strong>The side.</strong> <a href={ c('Title') }>Title</a> for the workspace&apos;s name, then <a href={ c('Menu') }>Menu</a>: two sections of links, the current page marked, a long name wrapping under itself.</li>
        <li><strong>The row of tools.</strong> <a href={ c('TextField') }>TextField</a> as a search, its × clearing it; <a href={ c('Select') }>Select</a> for the period; <a href={ c('Dropdown') }>Dropdown</a> for the rarer actions, Delete apart under a line; then the one primary <a href={ c('Button') }>Button</a>, last (<a href={ href('Patterns', 'Actions') }>Actions</a> says why).</li>
        <li><strong>The figures.</strong> Three <a href={ v('StatTile') }>StatTile</a>s in a <a href={ c('Grid') }>Grid</a>, the first one the hero; each says what it is compared with.</li>
        <li><strong>The charts.</strong> Each in a <a href={ c('Panel') }>Panel</a> with a title: <a href={ v('LineChart') }>LineChart</a> for three series over time, <a href={ v('SunburstChart') }>SunburstChart</a> for parts of a whole, <a href={ v('ColumnChart') }>ColumnChart</a> for one count a day.</li>
        <li><strong>The to-do list.</strong> <a href={ c('Progress') }>Progress</a> in its three sizes, <a href={ c('Checkbox') }>Checkbox</a>es, and <a href={ c('Tag') }>Tag</a>s in the four tones.</li>
      </ul>

      <h2 className="gd-h2"><span className="gd-n" aria-hidden="true">3</span>One Height in a Row</h2>
      <p className="gd-p">
        Everything in the row of tools is 40 tall: the field, the Select, More and New Report. A Select is 32 unless it
        is told <code>size=&quot;medium&quot;</code>, and beside a field of 40 it looked wrong (John, 19 Dec 2026: &ldquo;how
        come it is a different height&rdquo;). The same row, on its own, is on <a href={ c('Select') }>Select</a>, under In a
        Row of Fields and Buttons.
      </p>

      <h2 className="gd-h2"><span className="gd-n" aria-hidden="true">4</span>On a Phone</h2>
      <p className="gd-p">
        One column: the side menu first, then the title, and the tools wrap onto as many lines as they need. The
        figures stack, and the two panels side by side become one under the other. Nothing scrolls sideways.
      </p>
    </div>
  );
}
