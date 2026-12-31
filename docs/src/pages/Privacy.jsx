import React from 'react';
import { t } from '../i18n';
import T from '../i18n/T';
import './Guides.scss';

/**
 * What this site counts about a visit, and what it does not (reading.js does the counting). Linked from the footer of
 * every page. Change the counter and this page together: it must say what the counter does, no more and no less.
 */
export default function Privacy() {
  return (
    <div className="dx-page gd">
      <h1 className="dx-page-title">{ t('Privacy') }</h1>
      <p className="dx-lede"><T>
        This site counts page views and reading time on its own server. No cookies, and nothing goes to another company.
      </T></p>

      <h2 className="gd-h2"><T>What Is Counted</T></h2>
      <ul className="gd-list">
        <li><T>Which pages of the docs were opened, and for how many seconds each.</T></li>
        <li><T>How far down a page was scrolled.</T></li>
        <li><T>Which links to other sites were clicked.</T></li>
        <li><T>The site a visit came from, when the browser says, and whether it was a phone, a tablet or a desktop.</T></li>
      </ul>

      <h2 className="gd-h2"><T>What Is Not</T></h2>
      <ul className="gd-list">
        <li><T>No cookies, and nothing is stored in your browser for counting.</T></li>
        <li><T>No names, no accounts, nothing you type, no mouse tracking.</T></li>
        <li><T>Nothing is sent to an analytics or advertising company.</T></li>
      </ul>

      <h2 className="gd-h2"><T>The Server&apos;s Log</T></h2>
      <p className="gd-p"><T>
        Like most web servers, this one keeps a log of requests, with the internet address and the browser&apos;s name.
        Only the site&apos;s owner reads it. Addresses in logs older than six months are shortened.
      </T></p>

      <h2 className="gd-h2"><T>Opting Out</T></h2>
      <p className="gd-p"><T>
        A browser that asks not to be tracked (Global Privacy Control or Do Not Track) sends no reading counts at all.
      </T></p>
    </div>
  );
}
