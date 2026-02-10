import { extractSearchResults } from './links';
import { extractNextPageLink } from './next-page';

function main() {
    console.log('========== SEARCH RESULTS PARSING ==========');
    extractSearchResults();
    
    console.log('\n\n\n========== NEXT PAGE LINK EXTRACTION ==========');
    extractNextPageLink();
    
    console.log('\n\n\n========== ALL TASKS COMPLETED ==========');
}

main();
