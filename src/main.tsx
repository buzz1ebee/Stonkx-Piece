import { Devvit } from '@devvit/public-api';

Devvit.configure({
    redditAPI: true,
});

// Helper function to create the post
async function createStonkPost(context: any) {
    const { reddit, ui } = context;
    try {
        const subName = context.subredditName || 'stonnk_app_dev';
        console.log(`Submitting Stonkx Market post to subreddit: ${subName}`);

        await reddit.submitPost({
            title: 'One Piece Stonkx Market',
            subredditName: subName,
            preview: (
                <vstack height="100%" width="100%" alignment="middle center">
                    <text size="large">Loading Stonkx Market...</text>
                </vstack>
            ),
        });
        ui.showToast({ text: 'Successfully created Stonkx Market post!' });
    } catch (e: any) {
        console.error('Submit Error:', e);
        let errMsg = e?.message || String(e);
        ui.showToast({ text: `Error: ${errMsg.substring(0, 200)}` });
    }
}

// Menu item to create the game post
Devvit.addMenuItem({
    label: 'Create Stonkx Market Post',
    location: 'subreddit',
    onPress: async (_event, context) => {
        await createStonkPost(context);
    },
});

// Auto-create post on install
Devvit.addTrigger({
    event: 'AppInstall',
    onEvent: async (_event, context) => {
        try {
            await createStonkPost(context);
        } catch (e) {
            console.error('Failed to create post on install', e);
        }
    },
});

Devvit.addCustomPostType({
    name: 'Stonkx Market',
    height: 'tall',
    render: (context) => {
        return (
            <vstack height="100%" width="100%" alignment="center middle">
                <webview
                    id="stonkx-webview"
                    url="index.html"
                    width="100%"
                    height="100%"
                />
            </vstack>
        );
    },
});

export default Devvit;
